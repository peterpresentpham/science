import {
  lunarView,
  MOON_R,
  shadowPoint,
  type Site,
  siteVector,
  SUN_R,
  sunMoon,
  type Vec3,
} from '@science/astro';
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  DoubleSide,
  Line,
  LineBasicMaterial,
  LineDashedMaterial,
  Matrix3,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Quaternion,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';

import { textureUrl } from '@/lib/solar';

import {
  airFrag,
  bodyVert,
  glowFrag,
  glowVert,
  skyFrag,
  skyVert,
  starFrag,
  starVert,
  sunFrag,
} from '../solar/shaders';
import { starColor } from '../space/geometry';
import { attachInput, watchVisibility } from '../space/input';
import { clamp, flightAt, mix, mixLog, wrapPi } from '../space/math';
import { placeLabel } from '../space/ui';
import { ballVert, coneFrag, coneVert, earthFrag, lunaFrag, planeFrag } from './scene-shaders';

/** `system`: Trái Đất và Mặt Trăng trong kỳ này; `month`: cả vòng quỹ đạo; `all`: thêm Mặt Trời */
export type EclipseFocus = 'system' | 'month' | 'all' | 'sun' | 'earth' | 'moon';
export type EclipseLabel = 'sun' | 'earth' | 'moon' | 'shadow' | 'site';

export interface EclipseScene {
  setTime: (jd: number) => void;
  setKind: (kind: 'solar' | 'lunar', path: readonly Site[]) => void;
  setSite: (site: Site | null) => void;
  setFocus: (f: EclipseFocus) => void;
  setTrueScale: (on: boolean) => void;
  setCones: (on: boolean) => void;
  setOrbit: (on: boolean) => void;
  zoomBy: (factor: number) => void;
  rotateBy: (dx: number, dy: number) => void;
  dispose: () => void;
}

export interface EclipseSceneOptions {
  jd: number;
  kind: 'solar' | 'lunar';
  path: readonly Site[];
  site: Site | null;
  labels: ReadonlyMap<EclipseLabel, HTMLElement>;
  onSite: (s: Site) => void;
  onFocus: (f: EclipseFocus) => void;
}

/** Bán kính Trái Đất = 1. Chế độ dễ nhìn kéo Mặt Trăng và Mặt Trời lại gần; kích thước Mặt Trăng luôn thật. */
const NICE = { moon: 12, sun: 48, sunR: 6 };

/**
 * Khung cảnh quay theo Trái Đất quanh Mặt Trời: x luôn chỉ về Mặt Trời, y về cực Bắc hoàng đạo. Trả về các trục viết
 * trong khung gắn với Trái Đất.
 */
function axesAt(jd: number) {
  const { sun, moon, pole } = sunMoon(jd);
  const x = new Vector3(...sun).normalize();
  const y = new Vector3(...pole);
  const z = new Vector3().crossVectors(x, y).normalize();
  y.crossVectors(z, x);
  const m = new Vector3(...moon);
  return { x, y, z, sun, moon, m: new Vector3(m.dot(x), m.dot(y), m.dot(z)) };
}

/** Mặt phẳng quỹ đạo Mặt Trăng lúc này, viết thành y = a·x + b·z */
function orbitPlane(jd: number, m: Vector3) {
  const h = 0.05;
  // Khung quay theo Mặt Trời: đưa vị trí ở thời điểm sau về cùng một khung
  const next = axesAt(jd + h).m.applyAxisAngle(new Vector3(0, 1, 0), (h / 365.2422) * 2 * Math.PI);
  const n = next.cross(m);
  return { a: -n.x / n.y, b: -n.z / n.y };
}

/**
 * Chỗ vẽ Mặt Trăng khi khoảng cách bị nén còn `near`: một điểm trên vòng tròn nghiêng. Gần trục Mặt Trời – Trái Đất
 * thì độ lệch khỏi trục được giữ nguyên, nên bóng vẫn trúng hay trượt đúng như thật.
 */
function squeeze(m: Vector3, tilt: { a: number; b: number }, near: number, out: Vector3) {
  const t = m.z / near;
  const cos = Math.sign(m.x) / Math.cosh(t);
  const z = near * Math.tanh(t);
  const flat = tilt.a * m.length() * cos + tilt.b * z;
  const w = Math.exp(-((m.z / 5) ** 2));
  return out.set(near * cos, mix(flat, m.y, w), z);
}

export function createEclipseScene(host: HTMLElement, opts: EclipseSceneOptions): EclipseScene {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new WebGLRenderer({
    antialias: true,
    logarithmicDepthBuffer: true,
    powerPreference: 'high-performance',
  });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 1);
  renderer.autoClear = false;
  const canvas = renderer.domElement;
  canvas.style.cssText = 'position:absolute;inset:0;display:block;touch-action:none';
  host.appendChild(canvas);

  const camera = new PerspectiveCamera(40, 1, 0.01, 1e7);
  const scene = new Scene();
  const disposables: Array<{ dispose: () => void }> = [];
  const own = <T extends { dispose: () => void }>(x: T): T => {
    disposables.push(x);
    return x;
  };
  const material = (p: ConstructorParameters<typeof ShaderMaterial>[0]) =>
    own(new ShaderMaterial(p));
  let disposed = false;

  const loader = new TextureLoader();
  const load = (name: string, u: { value: unknown }) => {
    const get = (file: string, then?: () => void) =>
      loader.load(
        textureUrl(file),
        (t) => {
          if (disposed) return t.dispose();
          t.colorSpace = SRGBColorSpace;
          t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
          t.wrapS = RepeatWrapping;
          own(t);
          u.value = t;
          then?.();
        },
        undefined,
        () => {
          // Mất mạng: thiếu bản đồ thì vẫn còn bóng, quỹ đạo và nhãn
        }
      );
    get(`${name}.webp`, () => get(`${name}-hi.webp`));
  };
  const blank = own(new Texture());

  // ---------- Thiên thể ----------
  const sphere = own(new SphereGeometry(1, 128, 64));
  const add = <T extends Mesh | Line>(o: T, order: number): T => {
    o.frustumCulled = false;
    o.renderOrder = order;
    scene.add(o);
    return o;
  };
  const toEarth = new Matrix3();
  const earthMat = material({
    vertexShader: ballVert,
    fragmentShader: earthFrag,
    uniforms: {
      uMap: { value: blank },
      uNight: { value: blank },
      uClouds: { value: blank },
      uToEarth: { value: toEarth },
      uSunAt: { value: new Vector3() },
      uMoonAt: { value: new Vector3() },
      uSunR: { value: SUN_R },
      uMoonR: { value: MOON_R },
    },
  });
  load('earth', earthMat.uniforms.uMap!);
  load('earth-night', earthMat.uniforms.uNight!);
  load('earth-clouds', earthMat.uniforms.uClouds!);
  const earth = add(new Mesh(sphere, earthMat), 0);

  const AIR = 0.055;
  const airMat = material({
    vertexShader: bodyVert,
    fragmentShader: airFrag,
    side: BackSide,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uSun: { value: new Vector3() },
      uCenter: { value: new Vector3() },
      uRadius: { value: 1 },
      uHeight: { value: AIR },
      uPole: { value: new Vector3(0, 1, 0) },
      uStretch: { value: 0 },
      uAir: { value: new Color('#5aa2ff') },
      uAirPower: { value: 0.9 },
    },
  });
  const air = add(new Mesh(sphere, airMat), 1);
  air.scale.setScalar(1 + AIR);

  const moonMat = material({
    vertexShader: ballVert,
    fragmentShader: lunaFrag,
    uniforms: {
      uMap: { value: blank },
      uTrue: { value: new Vector3() },
      uMoonR: { value: MOON_R },
      uFace: { value: new Vector3() },
      uUmbra: { value: 0.7 },
      uPenumbra: { value: 1.3 },
      uDeep: { value: 0 },
    },
  });
  load('moon', moonMat.uniforms.uMap!);
  const moon = add(new Mesh(sphere, moonMat), 0);
  moon.scale.setScalar(MOON_R);

  const sunMat = material({
    vertexShader: bodyVert,
    fragmentShader: sunFrag,
    uniforms: { uMap: { value: blank }, uTime: { value: 0 } },
  });
  load('sun', sunMat.uniforms.uMap!);
  const sun = add(new Mesh(sphere, sunMat), 0);
  const glowMat = material({
    vertexShader: glowVert,
    fragmentShader: glowFrag,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uCenter: { value: new Vector3() },
      uSize: { value: 1 },
      uDisc: { value: 0.2 },
      uTime: { value: 0 },
    },
  });
  add(new Mesh(own(new PlaneGeometry(2, 2)), glowMat), 6);

  // ---------- Bóng ----------
  const coneGeo = own(new BufferGeometry());
  {
    const N = 96;
    const M = 12;
    const ring = new Float32Array((N + 1) * (M + 1) * 2);
    const index: number[] = [];
    for (let j = 0; j <= M; j++)
      for (let i = 0; i <= N; i++) {
        const a = j * (N + 1) + i;
        ring.set([(i / N) * 2 * Math.PI, j / M], a * 2);
        if (i < N && j < M) index.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1);
      }
    coneGeo.setAttribute(
      'position',
      new BufferAttribute(new Float32Array((ring.length / 2) * 3), 3)
    );
    coneGeo.setAttribute('aRing', new BufferAttribute(ring, 2));
    coneGeo.setIndex(index);
  }
  const cone = (color: string, base: number, edge: number, fade: number, order: number) => {
    const mat = material({
      vertexShader: coneVert,
      fragmentShader: coneFrag,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      uniforms: {
        uFrom: { value: new Vector3() },
        uTo: { value: new Vector3() },
        uRadii: { value: new Vector2() },
        uColor: { value: new Color(color) },
        uAlpha: { value: new Vector2(base, edge) },
        uFade: { value: fade },
      },
    });
    const mesh = add(new Mesh(coneGeo, mat), order);
    return {
      mesh,
      dim: (f: number) => (mat.uniforms.uAlpha!.value as Vector2).set(base * f, edge * f),
      set(from: Vector3, to: Vector3, r0: number, r1: number) {
        (mat.uniforms.uFrom!.value as Vector3).copy(from);
        (mat.uniforms.uTo!.value as Vector3).copy(to);
        (mat.uniforms.uRadii!.value as Vector2).set(r0, r1);
      },
    };
  };
  const cones = {
    moonPen: cone('#8fb0ff', 0.035, 0.3, 0.4, 3),
    moonUmbra: cone('#ff7a3c', 0.16, 0.6, 0, 4),
    moonAnt: cone('#ffc04d', 0.1, 0.5, 0, 4),
    earthPen: cone('#8fb0ff', 0.03, 0.26, 1, 3),
    earthUmbra: cone('#ff5a36', 0.09, 0.42, 1, 4),
  };

  // ---------- Quỹ đạo, mặt phẳng, đường đi của bóng ----------
  const SAMPLES = 256;
  const orbitGeo = own(new BufferGeometry());
  const orbitPos = new BufferAttribute(new Float32Array(SAMPLES * 3), 3);
  const orbitCol = new BufferAttribute(new Float32Array(SAMPLES * 3), 3);
  orbitGeo.setAttribute('position', orbitPos);
  orbitGeo.setAttribute('color', orbitCol);
  const orbitLine = add(
    new Line(
      orbitGeo,
      own(new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }))
    ),
    2
  );
  const planeMat = material({
    vertexShader: ballVert,
    fragmentShader: planeFrag,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    uniforms: { uOpacity: { value: 1 } },
  });
  const plane = add(new Mesh(own(new CircleGeometry(1, 128)), planeMat), 2);
  plane.rotation.x = -Math.PI / 2;
  let pathLine: Line | null = null;
  const pathMat = own(
    new LineDashedMaterial({ color: '#ffb06a', dashSize: 0.03, gapSize: 0.02, transparent: true })
  );
  const setPath = (sites: readonly Site[]) => {
    if (pathLine) {
      scene.remove(pathLine);
      pathLine.geometry.dispose();
      pathLine = null;
    }
    if (sites.length < 2) return;
    const g = new BufferGeometry().setFromPoints(
      sites.map((s) => new Vector3(...siteVector(s).up).multiplyScalar(1.003))
    );
    pathLine = add(new Line(g, pathMat), 2);
    pathLine.computeLineDistances();
    pathLine.matrixAutoUpdate = false;
  };

  // ---------- Bầu trời ----------
  const skyScene = new Scene();
  const skyCamera = new PerspectiveCamera();
  const turn = new Quaternion();
  const UP = new Vector3(0, 1, 0);
  const skyMat = material({
    vertexShader: skyVert,
    fragmentShader: skyFrag,
    side: BackSide,
    depthTest: false,
    depthWrite: false,
    uniforms: { uGalPole: { value: new Vector3() }, uGalCenter: { value: new Vector3() } },
  });
  const sky = new Mesh(own(new SphereGeometry(1, 48, 24)), skyMat);
  sky.frustumCulled = false;
  skyScene.add(sky);
  const starMat = material({
    vertexShader: starVert,
    fragmentShader: starFrag,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uPx: { value: dpr } },
  });
  /** Kinh, vĩ độ hoàng đạo → cảnh, lấy hướng Mặt Trời ở kinh độ 0 */
  const ecl = (lon: number, lat: number) => {
    const l = (lon * Math.PI) / 180;
    const b = (lat * Math.PI) / 180;
    return new Vector3(Math.cos(b) * Math.cos(l), Math.sin(b), -Math.cos(b) * Math.sin(l));
  };
  (skyMat.uniforms.uGalPole!.value as Vector3).copy(ecl(180.02, 29.81));
  (skyMat.uniforms.uGalCenter!.value as Vector3).copy(ecl(266.84, -5.54));
  const abort = new AbortController();
  fetch(textureUrl('stars.json'), { signal: abort.signal })
    .then((r) => (r.ok ? (r.json() as Promise<number[]>) : Promise.reject(new Error())))
    .then((flat) => {
      if (disposed) return;
      const n = flat.length / 4;
      const pos = new Float32Array(n * 3);
      const color = new Float32Array(n * 3);
      const mag = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        pos.set(ecl(flat[i * 4]!, flat[i * 4 + 1]!).toArray(), i * 3);
        mag[i] = flat[i * 4 + 2]!;
        color.set(starColor(flat[i * 4 + 3]!), i * 3);
      }
      const g = own(new BufferGeometry());
      g.setAttribute('position', new BufferAttribute(pos, 3));
      g.setAttribute('aColor', new BufferAttribute(color, 3));
      g.setAttribute('aMag', new BufferAttribute(mag, 1));
      const pts = new Points(g, starMat);
      pts.frustumCulled = false;
      skyScene.add(pts);
    })
    .catch(() => {
      // Mất mạng: trời không có sao
    });

  // ---------- Trạng thái ----------
  let { jd, kind, site } = opts;
  let width = 1;
  let height = 1;
  let k = 0;
  let kTarget = 0;
  let conesOn = true;
  let orbitOn = true;
  let focus: EclipseFocus = 'system';
  const moonPos = new Vector3();
  const sunPos = new Vector3();
  let sunRadius = NICE.sunR;
  let axes = axesAt(jd);
  let tilt = { a: 0, b: 0 };
  const spot = new Vector3();
  let spotOn = false;
  let eclipsed = false;
  setPath(opts.path);

  const place = () => {
    axes = axesAt(jd);
    const { x, y, z, m } = axes;
    tilt = orbitPlane(jd, m);
    squeeze(m, tilt, NICE.moon, moonPos);
    moonPos.lerp(m, k);
    const far = Math.hypot(...axes.sun);
    sunPos.set(mixLog(NICE.sun, far, k), 0, 0);
    sunRadius = mixLog(NICE.sunR, SUN_R, k);

    // Cột của ma trận là các trục cảnh viết trong khung Trái Đất
    toEarth.set(x.x, y.x, z.x, x.y, y.y, z.y, x.z, y.z, z.z);
    const u = earthMat.uniforms;
    (u.uSunAt!.value as Vector3).set(...axes.sun);
    (u.uMoonAt!.value as Vector3).set(...axes.moon);

    const lv = lunarView(jd);
    const dist = m.length();
    const mu = moonMat.uniforms;
    (mu.uTrue!.value as Vector3).copy(m);
    (mu.uFace!.value as Vector3).copy(m).normalize().negate();
    mu.uUmbra!.value = lv.umbra * dist;
    mu.uPenumbra!.value = lv.penumbra * dist;
    mu.uDeep!.value = clamp(lv.umbral, 0, 1.3);

    // Nón bóng Mặt Trăng dài đúng bằng khoảng cách tới Trái Đất, nên khi thẳng hàng nó kết thúc ở Trái Đất
    // Mặt Trăng đang ở trong bóng Trái Đất thì tự nó không đổ bóng nữa
    eclipsed = lv.penumbral > 0;
    const reach = moonPos.length();
    const scale = reach / dist;
    const gap = far - m.x;
    const near = (SUN_R - MOON_R) / gap;
    const tip = MOON_R / near;
    const end = new Vector3(moonPos.x - reach, moonPos.y, moonPos.z);
    const wide = MOON_R + (dist * (SUN_R + MOON_R)) / gap;
    cones.moonPen.set(moonPos, end, MOON_R, wide);
    const total = tip >= dist;
    const tipAt = new Vector3(moonPos.x - Math.min(tip, dist) * scale, moonPos.y, moonPos.z);
    cones.moonUmbra.set(moonPos, tipAt, MOON_R, total ? MOON_R - dist * near : 0);
    cones.moonAnt.set(tipAt, end, 0, total ? 0 : Math.abs(MOON_R - dist * near));
    cones.moonAnt.mesh.visible = conesOn && !total && !eclipsed;

    const L = 1.45;
    const back = new Vector3(-reach * L, 0, 0);
    cones.earthUmbra.set(new Vector3(), back, 1, Math.max(0, 1 + (lv.umbra * dist - 1) * L));
    cones.earthPen.set(new Vector3(), back, 1, 1 + (lv.penumbra * dist - 1) * L);

    const s = shadowPoint(jd);
    spotOn = s !== null;
    if (s) spot.copy(fromEarth(siteVector(s).up));
  };
  const fromEarth = (v: Vec3) => {
    const e = new Vector3(...v);
    return new Vector3(e.dot(axes.x), e.dot(axes.y), e.dot(axes.z));
  };

  /** Vòng quỹ đạo nằm trong mặt phẳng của lúc này; Mặt Trăng luôn ở trên vòng */
  const refreshOrbit = () => {
    const far = axes.m.length();
    const r = mix(NICE.moon, far, k);
    for (let i = 0; i < SAMPLES; i++) {
      const u = (i / (SAMPLES - 1)) * 2 * Math.PI;
      const [cos, z] = [Math.cos(u), r * Math.sin(u)];
      const y = tilt.a * far * cos + tilt.b * z;
      orbitPos.setXYZ(i, r * cos, y, z);
      // Trên mặt phẳng quỹ đạo Trái Đất: vàng; dưới: xanh
      const up = clamp(0.5 + y / 2, 0, 1);
      orbitCol.setXYZ(i, mix(0.25, 1, up), mix(0.5, 0.72, up), mix(1, 0.3, up));
    }
    orbitPos.needsUpdate = true;
    orbitCol.needsUpdate = true;
  };

  // ---------- Camera ----------
  let theta = 2.2;
  let phi = 1.2;
  let logD = Math.log(70);
  let thetaT = theta;
  let phiT = phi;
  let logDT = logD;
  const focusPos = new Vector3();
  const offset = new Vector3();
  const offsetFrom = new Vector3();
  let flight: Record<'t' | 'from' | 'peak' | 'to' | 'th0' | 'ph0' | 'th1' | 'ph1', number> | null =
    null;
  const anchorOf = (f: EclipseFocus, out: Vector3) => {
    if (f === 'sun') return out.copy(sunPos);
    if (f === 'moon') return out.copy(moonPos);
    if (f === 'all') return out.set(sunPos.x * 0.44, 0, 0);
    if (f === 'system') return out.copy(moonPos).multiplyScalar(0.46);
    return out.set(0, 0, 0);
  };
  const viewOf = (f: EclipseFocus): [number, number, number] => {
    const fit = Math.max(1, 1.5 / (width / height));
    const span = moonPos.length();
    switch (f) {
      case 'sun':
        return [sunRadius * 5.5, 2, 1.3];
      case 'moon':
        return [MOON_R * 5.6, kind === 'lunar' ? 1.72 : 2.1, 1.45];
      case 'earth':
        return [4.4, kind === 'lunar' ? 3.4 : 1.95, 1.2];
      case 'all':
        return [sunPos.x * 1.45 * fit, 2.75, 1.05];
      case 'month':
        return [span * 3.4 * fit, 2.6, 0.95];
      default:
        return [span * 1.55 * fit, kind === 'solar' ? 2.35 : 2.2, 1.18];
    }
  };
  const flyTo = (f: EclipseFocus) => {
    offset.copy(focusPos).sub(anchorOf(f, new Vector3()));
    focus = f;
    offsetFrom.copy(offset);
    const [d, th, ph] = viewOf(f);
    const to = Math.log(d);
    const th1 = theta + wrapPi(th - theta);
    if (reduce) {
      offset.set(0, 0, 0);
      flight = null;
      logD = logDT = to;
      theta = thetaT = th1;
      phi = phiT = ph;
      return;
    }
    const peak = Math.log(Math.max(Math.exp(logD), Math.exp(to), offset.length() * 1.05));
    flight = { t: 0, from: logD, peak, to, th0: theta, ph0: phi, th1, ph1: ph };
  };
  const limits = (): [number, number] => {
    const r = focus === 'sun' ? sunRadius : focus === 'moon' ? MOON_R : focus === 'earth' ? 1 : 1.6;
    return [Math.log(r * 1.35), Math.log(sunPos.x * 6)];
  };

  const resize = () => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height);
    camera.aspect = width / height;
  };
  resize();
  place();
  refreshOrbit();
  anchorOf(focus, focusPos);
  flyTo('system');
  if (flight) (flight as { t: number }).t = 0.25;

  const updateCamera = (dt: number) => {
    const damp = 1 - Math.exp(-dt * (reduce ? 60 : 9));
    if (flight) {
      flight.t = Math.min(1, flight.t + dt / 2.8);
      const f = flightAt(flight.t, flight.from, flight.peak, flight.to);
      offset.copy(offsetFrom).multiplyScalar(1 - f.pan);
      logD = logDT = f.logD;
      theta = thetaT = mix(flight.th0, flight.th1, f.turn);
      phi = phiT = mix(flight.ph0, flight.ph1, f.turn);
      if (flight.t >= 1) {
        offset.set(0, 0, 0);
        flight = null;
      }
    } else {
      if (Math.abs(kTarget - k) < 0.02) logDT = clamp(logDT, ...limits());
      theta += (thetaT - theta) * damp;
      phi += (phiT - phi) * damp;
      logD += (logDT - logD) * damp;
    }
    anchorOf(focus, focusPos).add(offset);
    camera.position.setFromSphericalCoords(Math.exp(logD), phi, theta);
    camera.lookAt(0, 0, 0);
    camera.near = Math.exp(logD) * 0.001;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };

  const tmp = new Vector3();
  const basis = new Matrix4();
  const updateMeshes = (time: number) => {
    // Gốc toạ độ của cảnh là điểm đang ngắm: ở tỉ lệ thật Mặt Trời cách tới 23.000 đơn vị
    const at = (o: Mesh | Line, p: Vector3) => o.position.copy(p).sub(focusPos);
    const zero = tmp.set(0, 0, 0);
    at(earth, zero);
    at(air, zero);
    at(plane, zero);
    plane.scale.setScalar(moonPos.length() * 1.12);
    plane.visible = orbitLine.visible = orbitOn;
    at(orbitLine, zero);
    at(moon, moonPos);
    at(sun, sunPos);
    sun.scale.setScalar(sunRadius);
    for (const [name, c] of Object.entries(cones)) {
      at(c.mesh, zero);
      if (name === 'moonAnt') continue;
      const moons = name.startsWith('moon');
      c.mesh.visible = conesOn && !(moons && eclipsed);
      // Bóng Trái Đất chỉ là phụ trong kỳ nhật thực; ngắm sát Mặt Trăng thì ở hẳn trong nón nên cho mờ đi
      if (!moons) c.dim(focus === 'moon' ? 0.12 : kind === 'solar' ? 0.35 : 1);
    }
    if (pathLine) {
      const { x, y, z } = axes;
      basis.set(x.x, x.y, x.z, 0, y.x, y.y, y.z, 0, z.x, z.y, z.z, 0, 0, 0, 0, 1);
      pathLine.matrix.copy(basis).setPosition(tmp.copy(focusPos).negate());
    }
    const toView = (p: Vector3, out: Vector3) =>
      out.copy(p).sub(focusPos).applyMatrix4(camera.matrixWorldInverse);
    toView(sunPos, airMat.uniforms.uSun!.value as Vector3);
    toView(new Vector3(), airMat.uniforms.uCenter!.value as Vector3);
    (airMat.uniforms.uPole!.value as Vector3)
      .set(0, 1, 0)
      .transformDirection(camera.matrixWorldInverse);
    const c = toView(sunPos, glowMat.uniforms.uCenter!.value as Vector3);
    const size = Math.max(sunRadius * 5, c.length() * 0.055);
    glowMat.uniforms.uSize!.value = size;
    glowMat.uniforms.uDisc!.value = clamp(sunRadius / size, 0.004, 0.2);
    glowMat.uniforms.uTime!.value = time;
    sunMat.uniforms.uTime!.value = time;
    // Khung quay theo Mặt Trời nên trời sao phải trôi ngược lại, một vòng mỗi năm
    const year = ((jd - 2451624.8) / 365.2422) * 2 * Math.PI;
    skyCamera.copy(camera, false);
    skyCamera.quaternion.premultiply(turn.setFromAxisAngle(UP, year));
    skyCamera.updateMatrixWorld();
  };

  const updateLabels = () => {
    const focal = height / 2 / Math.tan((camera.fov * Math.PI) / 360);
    const taken: Array<[number, number, number, number]> = [];
    const put = (id: EclipseLabel, p: Vector3, radius: number, visible: boolean) => {
      const el = opts.labels.get(id);
      if (!el) return;
      tmp.copy(p).sub(focusPos).applyMatrix4(camera.matrixWorldInverse);
      const depth = -tmp.z;
      const r = (radius / Math.max(depth, 1e-4)) * focal;
      tmp.applyMatrix4(camera.projectionMatrix);
      const x = ((tmp.x + 1) / 2) * width;
      const y = ((1 - tmp.y) / 2) * height;
      let show =
        visible && depth > 0 && x > 0 && x < width && y > -20 && y < height && r < height * 0.45;
      const w = (el.offsetWidth || 70) / 2 + 3;
      const top = y + Math.min(r, height * 0.4);
      if (show && taken.some((t) => x - w < t[2] && x + w > t[0] && top < t[3] && top + 26 > t[1]))
        show = false;
      if (show) taken.push([x - w, top, x + w, top + 26]);
      placeLabel(el, show, x, y, r);
      // Vùng bấm của nhãn kéo dài từ tâm thiên thể: để chuột xuyên qua thì mới chọn được nơi đứng trên mặt đất
      if (id === 'earth') el.style.pointerEvents = 'none';
    };
    const faces = (n: Vector3) => {
      const eye = tmp.copy(camera.position).add(focusPos).sub(n);
      return eye.dot(n) > 0;
    };
    const close = Math.exp(logD) < 26 || focus === 'earth';
    put('sun', sunPos, sunRadius, true);
    put('moon', moonPos, MOON_R, true);
    put('earth', new Vector3(), 1, true);
    if (site) {
      const n = fromEarth(siteVector(site).up);
      put('site', n, 0, kind === 'solar' && close && faces(n));
    }
    put('shadow', spot, 0, spotOn && close && faces(spot));
  };

  let raf = 0;
  let last = performance.now();
  let time = 0;
  let visible = true;
  let moved = false;
  const frame = (now: number) => {
    raf = 0;
    if (disposed || !visible) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduce) time += dt;
    if (Math.abs(kTarget - k) > 1e-4) {
      k += (kTarget - k) * (1 - Math.exp(-dt * (reduce ? 60 : 3)));
      moved = true;
    } else if (k !== kTarget) {
      k = kTarget;
      moved = true;
    }
    if (moved) {
      place();
      refreshOrbit();
      moved = false;
    }
    updateCamera(dt);
    updateMeshes(time);
    updateLabels();
    renderer.clear();
    renderer.render(skyScene, skyCamera);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    if (raf || disposed) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  // ---------- Tương tác ----------
  const ray = (x: number, y: number) =>
    new Vector3((x / width) * 2 - 1, 1 - (y / height) * 2, 0.5)
      .unproject(camera)
      .sub(camera.position)
      .normalize();
  /** Khoảng cách tới mặt cầu theo tia nhìn, null nếu trượt */
  const strike = (dir: Vector3, center: Vector3, r: number) => {
    const o = camera.position.clone().add(focusPos).sub(center);
    const b = o.dot(dir);
    const h = b * b - o.lengthSq() + r * r;
    return h < 0 || -b - Math.sqrt(h) < 0 ? null : -b - Math.sqrt(h);
  };
  const pick = (x: number, y: number, slop: number) => {
    const dir = ray(x, y);
    const px = Math.tan((camera.fov * Math.PI) / 360) / (height / 2);
    const hits = (
      [
        ['earth', new Vector3(), 1],
        ['moon', moonPos, MOON_R],
        ['sun', sunPos, sunRadius],
      ] as const
    )
      .map(([id, c, r]) => {
        const d = c.clone().sub(focusPos).distanceTo(camera.position);
        return { id, d: strike(dir, c, r) ?? strike(dir, c, r + slop * px * d) };
      })
      .filter((h): h is { id: 'earth' | 'moon' | 'sun'; d: number } => h.d !== null)
      .sort((a, b) => a.d - b.d);
    return { id: hits[0]?.id ?? null, dir };
  };
  const rotate = (dx: number, dy: number) => {
    flight = null;
    // Dừng bay giữa chừng thì tâm nhìn vẫn phải về đúng chỗ
    offset.multiplyScalar(0);
    thetaT -= dx;
    phiT = clamp(phiT - dy, 0.05, Math.PI - 0.05);
  };
  const zoom = (f: number) => {
    if (flight) flight.to = clamp(flight.to + Math.log(f), ...limits());
    else logDT = clamp(logDT + Math.log(f), ...limits());
  };
  const detach = attachInput(host, canvas, {
    rotate: (dx, dy) => {
      if (flight) {
        flight.th0 -= dx;
        flight.th1 -= dx;
        flight.ph1 = clamp(flight.ph1 - dy, 0.05, Math.PI - 0.05);
      } else rotate(dx, dy);
    },
    zoom,
    tap: (x, y, touch) => {
      const { id, dir } = pick(x, y, touch ? 18 : 8);
      if (!id) return;
      const d = id === 'earth' && kind === 'solar' ? strike(dir, new Vector3(), 1) : null;
      // Trái Đất đang nhỏ thì bay lại gần trước, đủ lớn rồi mới chọn nơi đứng
      if (d !== null && Math.exp(logD) < 14) {
        const p = camera.position.clone().add(focusPos).addScaledVector(dir, d);
        const e = p.applyMatrix3(toEarth).normalize();
        opts.onSite({
          lat: (Math.asin(clamp(e.z, -1, 1)) * 180) / Math.PI,
          lon: (Math.atan2(e.y, e.x) * 180) / Math.PI,
        });
      } else opts.onFocus(id);
    },
    hit: (x, y) => pick(x, y, 6).id !== null,
  });
  const unwatch = watchVisibility(host, (v) => {
    visible = v;
    if (v) wake();
  });
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  wake();

  return {
    setTime(v) {
      if (v === jd) return;
      jd = v;
      moved = true;
    },
    setKind(v, path) {
      kind = v;
      setPath(path);
      moved = true;
    },
    setSite(s) {
      site = s;
    },
    setFocus(f) {
      if (moved) place();
      flyTo(f);
    },
    setTrueScale(on) {
      if (kTarget === (on ? 1 : 0)) return;
      kTarget = on ? 1 : 0;
      // Đổi tỉ lệ thì khoảng cách xem phù hợp cũng đổi: tính theo cảnh đích
      const now = k;
      k = kTarget;
      place();
      const [d] = viewOf(focus);
      k = now;
      place();
      if (flight) flight.to = Math.log(d);
      else logDT = Math.log(d);
    },
    setCones(on) {
      conesOn = on;
      moved = true;
    },
    setOrbit(on) {
      orbitOn = on;
    },
    zoomBy: zoom,
    rotateBy: (dx, dy) => rotate(dx, dy),
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      abort.abort();
      ro.disconnect();
      detach();
      unwatch();
      setPath([]);
      for (const d of disposables) d.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

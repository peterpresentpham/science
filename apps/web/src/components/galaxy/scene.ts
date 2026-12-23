import {
  GALAXY_MAP_KPC,
  GALAXY_PLACES,
  type GalaxyPlace,
  type GalaxyPlaceId,
  SUN_TO_CENTER_KPC,
} from '@science/astro';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  DoubleSide,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix3,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';

import { textureUrl } from '@/lib/solar';

import { orbitFrag, orbitVert } from '../solar/shaders';
import { orbitGeometry, starColor } from '../space/geometry';
import { attachInput, watchVisibility } from '../space/input';
import { clamp, flightAt, wrapPi } from '../space/math';
import { screenVert } from '../space/shaders';
import { placeLabel } from '../space/ui';
import {
  fieldVert,
  galaxyFrag,
  globularVert,
  nearStarVert,
  photoFrag,
  photoVert,
  pointFrag,
  screenFrag,
  sparkVert,
} from './shaders';

export type GalaxyFocus = GalaxyPlaceId | 'all';

export interface GalaxyPhotoUrl {
  small: string;
  large: string;
  w: number;
  h: number;
}

export interface GalaxyScene {
  setFocus: (f: GalaxyFocus) => void;
  /** Nhìn từ trên xuống, nhìn nghiêng cạnh đĩa, hoặc đứng ở Trái Đất nhìn về tâm */
  setView: (v: 'top' | 'edge' | 'earth') => void;
  /** Chỉ hiện nhãn của các điểm này */
  setShown: (ids: ReadonlySet<GalaxyPlaceId>) => void;
  setInset: (px: number) => void;
  zoomBy: (factor: number) => void;
  rotateBy: (dx: number, dy: number) => void;
  dispose: () => void;
}

export interface GalaxySceneOptions {
  focus: GalaxyFocus;
  shown: ReadonlySet<GalaxyPlaceId>;
  photos: Partial<Record<GalaxyPlaceId, GalaxyPhotoUrl>>;
  labels: ReadonlyMap<GalaxyPlaceId, HTMLElement>;
  onPick: (id: GalaxyPlaceId) => void;
  /** Bao nhiêu kpc ứng với một điểm ảnh ở khoảng cách của điểm nhìn */
  onScale: (kpcPerPixel: number) => void;
}

/** Khoảng cách camera – điểm nhìn sau khi thu phóng cảnh, không đổi */
const VIEW = 10;
const LY = 1 / 3261.56;
const MAX_D = 2600;
/** Bề ngang của ảnh trong cảnh (kpc) khi khác kích thước thật của thiên thể: trường nhìn của ảnh, hoặc vẽ to lên */
const PHOTO_KPC: Partial<Record<GalaxyPlaceId, number>> = {
  // Hố đen nhỏ hơn hệ Mặt Trời: vẽ to cả tỉ lần để thấy được (trang có ghi)
  sgrA: 0.004,
  cygX1: 0.004,
  betelgeuse: 0.0006,
  helix: 5 * LY,
  ring: 2 * LY,
  crab: 14 * LY,
  casA: 16 * LY,
  orion: 26 * LY,
  m13: 22 * LY,
  omegaCen: 180 * LY,
  doubleCluster: 230 * LY,
  andromeda: 72,
  lmc: 11,
  smc: 7,
};

export function createGalaxyScene(host: HTMLElement, opts: GalaxySceneOptions): GalaxyScene {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.autoClear = false;
  const canvas = renderer.domElement;
  canvas.style.cssText = 'position:absolute;inset:0;display:block;touch-action:none';
  host.appendChild(canvas);

  const camera = new PerspectiveCamera(45, 1, 0.001, 1e7);
  const disposables: Array<{ dispose: () => void }> = [];
  const own = <T extends { dispose: () => void }>(x: T): T => {
    disposables.push(x);
    return x;
  };
  const material = (p: ConstructorParameters<typeof ShaderMaterial>[0]) =>
    own(new ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, ...p }));
  let disposed = false;
  let dirty = true;

  const loader = new TextureLoader();
  const load = (url: string, use: (t: Texture) => void) =>
    loader.load(
      url,
      (t) => {
        if (disposed) return t.dispose();
        t.colorSpace = SRGBColorSpace;
        own(t);
        use(t);
        dirty = true;
      },
      undefined,
      () => {
        // Mất mạng: phần tương ứng để trống, các nhãn vẫn dùng được
      }
    );

  // ---------- Ánh sáng thiên hà ----------
  const map = { value: own(new Texture()) as Texture };
  const mapKpc = { value: GALAXY_MAP_KPC };
  const plane = own(new PlaneGeometry(2, 2));
  const volume = new Scene();
  const volumeMat = own(
    new ShaderMaterial({
      vertexShader: screenVert,
      fragmentShader: galaxyFrag,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uMap: map,
        uMapKpc: mapKpc,
        uCam: { value: new Vector3() },
        uCamRot: { value: new Matrix3() },
        uProj: { value: new Vector4() },
        uTexels: { value: 2048 },
        uPixelAngle: { value: 0.001 },
        uDust: { value: 3.4 },
        uHaze: { value: 0.07 },
      },
    })
  );
  const volumeQuad = new Mesh(plane, volumeMat);
  volumeQuad.frustumCulled = false;
  volume.add(volumeQuad);
  const target = own(
    new WebGLRenderTarget(4, 4, {
      type: HalfFloatType,
      depthBuffer: false,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
    })
  );

  const scene = new Scene();
  const screenMat = material({
    vertexShader: screenVert,
    fragmentShader: screenFrag,
    transparent: false,
    uniforms: {
      uImage: { value: target.texture },
      uExposure: { value: 1 },
      uContrast: { value: 1 },
    },
  });
  const screenQuad = new Mesh(plane, screenMat);
  screenQuad.frustumCulled = false;
  screenQuad.renderOrder = -10;
  scene.add(screenQuad);

  const S = { value: 1 };
  const focusU = { value: new Vector3() };
  const sunRel = { value: new Vector3() };
  const camRel = { value: new Vector3() };
  const addPoints = (geo: BufferGeometry, mat: ShaderMaterial, order: number) => {
    const pts = new Points(own(geo), mat);
    pts.frustumCulled = false;
    pts.renderOrder = order;
    scene.add(pts);
    return mat;
  };

  // Hạt rải theo hình: đọc ảnh một lần ở cỡ nhỏ rồi lấy mẫu theo độ sáng
  const sparkMat = material({
    vertexShader: sparkVert,
    fragmentShader: pointFrag,
    blending: AdditiveBlending,
    uniforms: { uFocus: focusU, uS: S, uPx: { value: dpr }, uFade: { value: 0 } },
  });
  const seedSparks = (img: CanvasImageSource) => {
    const n = 512;
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, n, n);
    const px = ctx.getImageData(0, 0, n, n).data;
    const count = 70_000;
    const position = new Float32Array(count * 3);
    const color = new Float32Array(count * 3);
    const size = new Float32Array(count);
    let seed = 20260101;
    const u = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0, guard = 0; i < count && guard < 6_000_000; guard++) {
      const x = u();
      const y = u();
      const k = (Math.floor(y * n) * n + Math.floor(x * n)) * 4;
      const [r, g, b] = [px[k]! / 255, px[k + 1]! / 255, px[k + 2]! / 255];
      const l = (r + g + b) / 3;
      const X = (x - 0.5) * GALAXY_MAP_KPC;
      const Z = (y - 0.5) * GALAXY_MAP_KPC;
      if (Math.hypot(X, Z) > 0.46 * GALAXY_MAP_KPC || u() > l * l * 2.2) continue;
      const bulge = Math.exp(-((X * X + Z * Z) / 5));
      const h = 0.1 + 0.55 * bulge;
      position.set([X, -Math.log(1 - u() * 0.995) * h * (u() < 0.5 ? -1 : 1), Z], i * 3);
      const bright = 0.02 + 0.42 * u() ** 14;
      color.set(
        [r / l, g / l, b / l].map((v) => v * bright),
        i * 3
      );
      size[i] = 0.8 + 0.9 * u() ** 6;
      i++;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(position, 3));
    g.setAttribute('aColor', new BufferAttribute(color, 3));
    g.setAttribute('aSize', new BufferAttribute(size, 1));
    addPoints(g, sparkMat, 1);
  };

  const useMap = (t: Texture, texels: number) => {
    t.minFilter = LinearMipmapLinearFilter;
    map.value = t;
    volumeMat.uniforms.uTexels!.value = texels;
  };
  load(textureUrl('galaxy.webp'), (t) => {
    if (volumeMat.uniforms.uTexels!.value === 2048) useMap(t, 2048);
    seedSparks(t.image as CanvasImageSource);
    // Bản nét nặng hơn 85 MB bộ nhớ đồ hoạ: chỉ dùng khi không phải màn hình nhỏ
    if (window.matchMedia('(min-width: 768px)').matches)
      load(textureUrl('galaxy-hi.webp'), (hi) => useMap(hi, 4096));
  });

  // Hai lớp trường sao lặp quanh điểm nhìn
  const fieldGeo = (() => {
    const n = 26_000;
    const p = new Float32Array(n * 3);
    let seed = 77;
    for (let i = 0; i < n * 3; i++) {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      p[i] = seed / 4294967296;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(p, 3));
    return g;
  })();
  const fields = [0, 1].map(() =>
    addPoints(
      fieldGeo,
      material({
        vertexShader: fieldVert,
        fragmentShader: pointFrag,
        blending: AdditiveBlending,
        uniforms: {
          uMap: map,
          uMapKpc: mapKpc,
          uFocus: focusU,
          uCell: { value: new Vector3() },
          uL: { value: 1 },
          uS: S,
          uPx: { value: dpr },
          uFade: { value: 0 },
        },
      }),
      2
    )
  );

  const abort = new AbortController();
  const json = (file: string) =>
    fetch(textureUrl(file), { signal: abort.signal }).then((r) =>
      r.ok ? (r.json() as Promise<number[]>) : Promise.reject(new Error(String(r.status)))
    );
  /** Thiên hà (x về tâm, y theo chiều quay, z về cực Bắc) → khung cảnh */
  const toScene = (x: number, y: number, z: number): [number, number, number] => [-y, z, -x];
  const nearMat = material({
    vertexShader: nearStarVert,
    fragmentShader: pointFrag,
    blending: AdditiveBlending,
    uniforms: {
      uSunRel: sunRel,
      uCamRel: camRel,
      uS: S,
      uPx: { value: dpr },
      uFade: { value: 0 },
    },
  });
  const globMat = material({
    vertexShader: globularVert,
    fragmentShader: pointFrag,
    blending: AdditiveBlending,
    uniforms: { uSunRel: sunRel, uS: S, uPx: { value: dpr }, uFade: { value: 1 } },
  });
  json('near-stars.json')
    .then((flat) => {
      if (disposed) return;
      const n = flat.length / 5;
      const position = new Float32Array(n * 3 + 3);
      const color = new Float32Array(n * 3 + 3);
      const abs = new Float32Array(n + 1);
      for (let i = 0; i < n; i++) {
        const [x, y, z, m, bv] = flat.slice(i * 5, i * 5 + 5) as [
          number,
          number,
          number,
          number,
          number,
        ];
        position.set(toScene(x, y, z), i * 3);
        color.set(starColor(bv), i * 3);
        abs[i] = m;
      }
      // Mặt Trời: một ngôi sao rất thường, cấp tuyệt đối 4,83
      color.set(starColor(0.65), n * 3);
      abs[n] = 4.83;
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(position, 3));
      g.setAttribute('aColor', new BufferAttribute(color, 3));
      g.setAttribute('aAbs', new BufferAttribute(abs, 1));
      addPoints(g, nearMat, 3);
      dirty = true;
    })
    .catch(() => {});
  json('globulars.json')
    .then((flat) => {
      if (disposed) return;
      const p = new Float32Array(flat.length);
      for (let i = 0; i < flat.length; i += 3)
        p.set(toScene(flat[i]!, flat[i + 1]!, flat[i + 2]!), i);
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(p, 3));
      addPoints(g, globMat, 3);
      dirty = true;
    })
    .catch(() => {});

  // Đường Mặt Trời đi quanh tâm thiên hà
  const sunOrbit = material({
    vertexShader: orbitVert,
    fragmentShader: orbitFrag,
    side: DoubleSide,
    uniforms: {
      uCenter: { value: new Vector3() },
      uPv: { value: new Vector3() },
      uQv: { value: new Vector3() },
      uE: { value: 0 },
      uPixel: { value: new Vector2() },
      uWidth: { value: 1.8 },
      uColor: { value: new Vector3(1, 0.78, 0.35) },
      uOpacity: { value: 0 },
    },
  });
  const orbitMesh = new Mesh(own(orbitGeometry()), sunOrbit);
  orbitMesh.frustumCulled = false;
  orbitMesh.renderOrder = 4;
  scene.add(orbitMesh);

  // ---------- Các điểm nổi bật ----------
  interface Spot {
    place: GalaxyPlace;
    pos: Vector3;
    /** Bán kính vẽ (kpc); 0 với sao và cấu trúc */
    radius: number;
    photo: { mat: ShaderMaterial; mesh: Mesh; hi: boolean } | null;
    x: number;
    y: number;
    r: number;
    front: boolean;
    labelW: number;
  }
  const spots = new Map<GalaxyPlaceId, Spot>();
  for (const place of GALAXY_PLACES) {
    const img = opts.photos[place.id];
    const width = PHOTO_KPC[place.id] ?? (place.sizeLy ?? 0) * LY;
    let photo: Spot['photo'] = null;
    if (img && width > 0) {
      const long = Math.max(img.w, img.h);
      const mat = material({
        vertexShader: photoVert,
        fragmentShader: photoFrag,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
        uniforms: {
          uPhoto: { value: null },
          uCenter: { value: new Vector3() },
          uSize: { value: new Vector2(img.w / long, img.h / long) },
          uOpacity: { value: 0 },
        },
      });
      const mesh = new Mesh(plane, mat);
      mesh.frustumCulled = false;
      mesh.renderOrder = 5;
      mesh.visible = false;
      scene.add(mesh);
      photo = { mat, mesh, hi: false };
      load(img.small, (t) => {
        if (!photo!.hi) mat.uniforms.uPhoto!.value = t;
      });
    }
    spots.set(place.id, {
      place,
      pos: new Vector3(...place.position),
      radius: width / 2,
      photo,
      x: 0,
      y: 0,
      r: 0,
      front: false,
      labelW: 0,
    });
  }
  const loadHi = (s: Spot) => {
    const img = opts.photos[s.place.id];
    if (!s.photo || s.photo.hi || !img) return;
    s.photo.hi = true;
    const { mat } = s.photo;
    load(img.large, (t) => (mat.uniforms.uPhoto!.value = t));
  };

  // ---------- Camera ----------
  let width = 1;
  let height = 1;
  let inset = 0;
  let insetTarget = 0;
  let focus: GalaxyFocus = 'all';
  let shown = opts.shown;
  let touched = false;
  let theta = 0.5;
  let phi = 0.8;
  let logD = 0;
  let thetaT = theta;
  let phiT = phi;
  let logDT = 0;
  const focusPos = new Vector3();
  const offset = new Vector3();
  const offsetFrom = new Vector3();
  let flight: {
    t: number;
    from: number;
    peak: number;
    to: number;
    th0: number;
    ph0: number;
    th1: number;
    ph1: number;
  } | null = null;
  const origin = new Vector3();
  /** Lệch khỏi điểm đang ngắm: góc nhìn từ Trái Đất cần camera nằm đúng chỗ Mặt Trời */
  const bias = new Vector3();
  const target0 = new Vector3();
  const anchor = () => target0.copy(focus === 'all' ? origin : spots.get(focus)!.pos).add(bias);
  const niceDistance = (f: GalaxyFocus) => {
    const aspect = Math.max(0.35, (width - insetTarget) / height);
    if (f === 'all') return 44 * Math.max(1, 1.25 / aspect);
    const s = spots.get(f)!;
    if (s.place.kind === 'structure') return 17;
    if (f === 'sun') return 0.03;
    if (s.radius > 0) return s.radius * 4.2 * Math.max(1, 1 / aspect);
    return s.place.kind === 'star' ? 0.004 : 0.05;
  };
  const minDistance = () => {
    const r = focus === 'all' ? 0 : spots.get(focus)!.radius;
    return r > 0 ? r * 1.2 : focus === 'all' ? 1.5 : 0.0006;
  };
  const limit = (v: number) => clamp(v, Math.log(minDistance()), Math.log(MAX_D));

  const fly = (next: GalaxyFocus, to: number, th1: number, ph1: number, ahead = 0) => {
    focusPos.copy(anchor()).add(offset);
    focus = next;
    bias.set(0, 0, -ahead);
    offset.copy(focusPos).sub(anchor());
    offsetFrom.copy(offset);
    if (next !== 'all') loadHi(spots.get(next)!);
    th1 = theta + wrapPi(th1 - theta);
    if (reduce) {
      offset.set(0, 0, 0);
      flight = null;
      logD = logDT = to;
      theta = thetaT = th1;
      phi = phiT = ph1;
      return;
    }
    const peak = Math.log(Math.max(Math.exp(logD), Math.exp(to), offset.length() * 1.1));
    flight = { t: 0, from: logD, peak, to, th0: theta, ph0: phi, th1, ph1 };
  };
  const flyTo = (next: GalaxyFocus) => {
    const to = Math.log(niceDistance(next));
    if (next === 'all') return fly(next, to, theta, 0.8);
    const { place, pos } = spots.get(next)!;
    if (place.kind === 'structure') return fly(next, to, theta, 0.6);
    // Đứng phía ngoài nhìn về tâm thiên hà, để nền sau lưng thiên thể là dải sáng
    const away = pos.length() > 0.5 ? Math.atan2(pos.x, pos.z) + 0.5 : theta;
    fly(next, to, away, place.kind === 'galaxy' ? 1.15 : 1.32);
  };

  const resize = () => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height);
    camera.aspect = width / height;
    // Phần thể tích nặng nhất: vẽ ở khoảng 0,9 triệu điểm ảnh rồi phóng lên
    const scale = Math.min(1, Math.sqrt(900_000 / (width * height)));
    target.setSize(Math.ceil(width * scale), Math.ceil(height * scale));
    dirty = true;
  };
  resize();
  logD = Math.log(niceDistance('all') * (reduce ? 1 : 2.4));
  logDT = Math.log(niceDistance('all'));
  if (opts.focus !== 'all') flyTo(opts.focus);

  // ---------- Vẽ ----------
  const view = new Vector3();
  const order = [...spots.values()];
  let last = performance.now();
  let lastScale = 0;
  let raf = 0;
  let visible = true;
  let state = '';

  const updateCamera = (dt: number) => {
    const damp = 1 - Math.exp(-dt * (reduce ? 60 : 9));
    if (flight) {
      flight.t = Math.min(1, flight.t + dt / 3.4);
      const f = flightAt(flight.t, flight.from, flight.peak, flight.to);
      offset.copy(offsetFrom).multiplyScalar(1 - f.pan);
      logD = f.logD;
      theta = flight.th0 + (flight.th1 - flight.th0) * f.turn;
      phi = flight.ph0 + (flight.ph1 - flight.ph0) * f.turn;
      logDT = logD;
      thetaT = theta;
      phiT = phi;
      if (flight.t >= 1) {
        offset.set(0, 0, 0);
        flight = null;
      }
    } else {
      if (!touched && !reduce && focus === 'all') thetaT += dt * 0.018;
      logDT = limit(logDT);
      theta += (thetaT - theta) * damp;
      phi += (phiT - phi) * damp;
      logD += (logDT - logD) * (touched ? damp : 1 - Math.exp(-dt * 1.5));
    }
    inset += (insetTarget - inset) * damp;
    focusPos.copy(anchor()).add(offset);
    camera.position.setFromSphericalCoords(VIEW, phi, theta);
    camera.lookAt(0, 0, 0);
    camera.fov = camera.aspect < 0.9 ? 55 : 45;
    camera.setViewOffset(width, height, inset / 2, 0, width, height);
    camera.updateMatrixWorld();
  };

  const updateUniforms = () => {
    const D = Math.exp(logD);
    S.value = VIEW / D;
    focusU.value.copy(focusPos);
    sunRel.value.copy(spots.get('sun')!.pos).sub(focusPos);
    camRel.value.copy(camera.position).divideScalar(S.value);

    const v = volumeMat.uniforms;
    (v.uCam!.value as Vector3).copy(focusPos).add(camRel.value);
    (v.uCamRot!.value as Matrix3).setFromMatrix4(camera.matrixWorld);
    const e = camera.projectionMatrix.elements;
    (v.uProj!.value as Vector4).set(e[0]!, e[5]!, e[8]!, e[9]!);
    v.uPixelAngle!.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / target.height;

    // Đứng trong đĩa thì tia đi qua rất nhiều sao: giảm sáng để dải Ngân Hà không cháy
    const cam = v.uCam!.value as Vector3;
    const inside =
      Math.exp(-Math.abs(cam.y) / 0.8) * clamp((22 - Math.hypot(cam.x, cam.z)) / 6, 0, 1);
    // Nhìn dọc theo mặt đĩa, ánh sáng dồn lại rất dày: giảm sáng để thấy được dải bụi
    const slant = Math.abs(camera.position.y) / VIEW;
    // Ở giữa phần phình, sao dày gấp nhiều lần
    const core = 1 - 0.75 * Math.exp(-cam.lengthSq() / 6);
    const face = 0.2 + 0.8 * clamp(slant / 0.45, 0, 1);
    screenMat.uniforms.uExposure!.value = 1.15 * face * (1 - inside) + 0.3 * core * inside;
    v.uDust!.value = 3.4 * (1 - inside) + 0.42 * inside;
    v.uHaze!.value = 0.07 * (1 - 0.85 * inside);
    screenMat.uniforms.uContrast!.value = 1 + 1.1 * inside;

    sparkMat.uniforms.uFade!.value = face * clamp((D - 0.4) / 2, 0, 1) * clamp(120 / D, 0, 1);
    nearMat.uniforms.uFade!.value = clamp(1.6 - D / 1.2, 0, 1);
    globMat.uniforms.uFade!.value = clamp(D / 2, 0.35, 1);

    // Cỡ khối trường sao là luỹ thừa của 2 gần với tầm nhìn; hai cỡ liền nhau trộn theo phần lẻ
    const level = Math.log2(D * 3);
    const base = Math.floor(level);
    const near = sunRel.value.length() < 0.6 && D < 0.6 ? 0.25 : 1;
    fields.forEach((mat, i) => {
      const L = 2 ** (base + i);
      const w = i === 0 ? 1 - (level - base) : level - base;
      const u = mat.uniforms;
      u.uL!.value = L;
      const cell = u.uCell!.value as Vector3;
      for (const k of ['x', 'y', 'z'] as const) cell[k] = ((focusPos[k] / L) % 1) + 1;
      u.uFade!.value = w * near * clamp((14 - D) / 8, 0, 1) * clamp((D - 0.003) / 0.02, 0, 1);
    });

    // Vòng quỹ đạo của Mặt Trời (nhìn từ cực Bắc: quay theo chiều kim đồng hồ)
    const o = sunOrbit.uniforms;
    const set = (key: string, x: number, z: number) =>
      (o[key]!.value as Vector3)
        .set(x, 0, z)
        .transformDirection(camera.matrixWorldInverse)
        .multiplyScalar(SUN_TO_CENTER_KPC * S.value);
    set('uPv', 0, 1);
    set('uQv', -1, 0);
    (o.uCenter!.value as Vector3)
      .copy(sunRel.value)
      .multiplyScalar(S.value)
      .applyMatrix4(camera.matrixWorldInverse);
    (o.uPixel!.value as Vector2).set(2 / width, 2 / height);
    o.uOpacity!.value = shown.has('sun')
      ? 0.95 * clamp((D - 1) / 5, 0, 1) * clamp(90 / D, 0, 1)
      : 0;
    orbitMesh.visible = (o.uOpacity!.value as number) > 0.004;
  };

  const updateSpots = () => {
    const focal = height / 2 / Math.tan((camera.fov * Math.PI) / 360);
    const D = Math.exp(logD);
    for (const s of order) {
      view.copy(s.pos).sub(focusPos).multiplyScalar(S.value);
      if (s.photo) (s.photo.mat.uniforms.uCenter!.value as Vector3).copy(view);
      view.applyMatrix4(camera.matrixWorldInverse);
      const depth = -view.z;
      const r = ((s.radius * S.value) / Math.max(depth, 1e-3)) * focal;
      view.applyMatrix4(camera.projectionMatrix);
      s.x = ((view.x + 1) / 2) * width;
      s.y = ((1 - view.y) / 2) * height;
      s.front = depth > 0.001;
      s.r = r;
      if (s.photo) {
        const u = s.photo.mat.uniforms;
        const img = opts.photos[s.place.id]!;
        const long = Math.max(img.w, img.h);
        (u.uSize!.value as Vector2)
          .set(img.w / long, img.h / long)
          .multiplyScalar(s.radius * S.value);
        const a = u.uPhoto!.value && s.front ? clamp((r - 3) / 14, 0, 1) : 0;
        u.uOpacity!.value = a;
        s.photo.mesh.visible = a > 0;
      }
    }
    const taken: Array<[number, number, number, number]> = [];
    const list = focus === 'all' ? order : [spots.get(focus)!, ...order];
    const seen = new Set<Spot>();
    for (const s of list) {
      if (seen.has(s)) continue;
      seen.add(s);
      const el = opts.labels.get(s.place.id);
      if (!el) continue;
      let show =
        s.front &&
        (shown.has(s.place.id) || s.place.id === focus) &&
        s.x > -40 &&
        s.x < width + 40 &&
        s.y > -10 &&
        s.y < height + 10 &&
        s.r < height * 0.3;
      // Tên nhánh xoắn chỉ có nghĩa khi nhìn cả thiên hà
      if (s.place.kind === 'structure' && (D < 4 || D > 110)) show = false;
      if (show) {
        if (!s.labelW) s.labelW = el.offsetWidth || 70;
        const w = s.labelW / 2 + 3;
        const box: [number, number, number, number] = [
          s.x - w,
          s.y - 7,
          s.x + w,
          s.y + Math.min(s.r, 80) + 24,
        ];
        if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1]))
          show = false;
        else taken.push(box);
      }
      placeLabel(el, show, s.x, s.y, s.r > 14 ? s.r : 0);
    }
  };

  const frame = (now: number) => {
    raf = 0;
    if (disposed || !visible) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    updateCamera(dt);
    // Thiên hà đứng yên: chỉ vẽ lại khi camera đổi hoặc vừa có thêm dữ liệu
    const next = [theta, phi, logD, inset, focusPos.x, focusPos.y, focusPos.z]
      .map((v) => v.toFixed(7))
      .join();
    if (dirty || next !== state) {
      state = next;
      dirty = false;
      updateUniforms();
      updateSpots();
      renderer.setRenderTarget(target);
      renderer.render(volume, camera);
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(scene, camera);
      if (now - lastScale > 120) {
        lastScale = now;
        opts.onScale(
          (Math.exp(logD) * 2 * Math.tan((camera.fov * Math.PI) / 360)) / Math.max(height, 1)
        );
      }
    }
    raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    if (raf || disposed) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  // ---------- Tương tác ----------
  const rotate = (dx: number, dy: number) => {
    touched = true;
    if (flight) {
      flight.th0 -= dx;
      flight.th1 -= dx;
      flight.ph1 = clamp(flight.ph1 - dy, 0.03, Math.PI - 0.03);
    } else {
      thetaT -= dx;
      phiT = clamp(phiT - dy, 0.03, Math.PI - 0.03);
    }
  };
  const zoom = (f: number) => {
    touched = true;
    if (flight) flight.to = limit(flight.to + Math.log(f));
    else logDT = limit(logDT + Math.log(f));
  };
  const pick = (x: number, y: number, slop: number): GalaxyPlaceId | null => {
    let best: GalaxyPlaceId | null = null;
    let score = Infinity;
    for (const s of order) {
      const el = opts.labels.get(s.place.id);
      const seen = s.front && (el?.style.opacity === '1' || (s.photo?.mesh.visible && s.r > 14));
      if (!seen) continue;
      const gap = Math.hypot(s.x - x, s.y - y) - (s.photo?.mesh.visible ? s.r * 0.7 : 2);
      if (gap < slop && gap < score) {
        score = gap;
        best = s.place.id;
      }
    }
    return best;
  };
  const detach = attachInput(host, canvas, {
    rotate,
    zoom,
    tap: (x, y, touch) => {
      const id = pick(x, y, touch ? 22 : 10);
      if (id) opts.onPick(id);
    },
    hit: (x, y) => pick(x, y, 6) !== null,
  });
  const unwatch = watchVisibility(host, (v) => {
    visible = v;
    if (v) wake();
  });
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  wake();

  return {
    setFocus(f) {
      touched = true;
      flyTo(f);
    },
    setView(v) {
      touched = true;
      if (v === 'earth') {
        // Sát Mặt Trời, mặt hướng về tâm thiên hà: thấy dải Ngân Hà như trên bầu trời đêm
        fly('sun', Math.log(0.0007), 0, Math.PI / 2 - 0.02, 0.0007);
        return;
      }
      fly('all', Math.log(niceDistance('all')), theta, v === 'top' ? 0.03 : Math.PI / 2 - 0.035);
    },
    setShown(ids) {
      shown = ids;
      dirty = true;
    },
    setInset(px) {
      insetTarget = px;
    },
    zoomBy: zoom,
    rotateBy: rotate,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      abort.abort();
      ro.disconnect();
      detach();
      unwatch();
      for (const d of disposables) d.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

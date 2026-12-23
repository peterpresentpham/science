import {
  bodyAxes,
  J2000,
  ORBITER_IDS,
  type OrbiterId,
  orbitPoint,
  orbitState,
  SATELLITE_IDS,
  satelliteDirection,
  type SatelliteId,
  SOLAR_BODIES,
  SOLAR_BODY_IDS,
  type SolarBodyId,
  type Vec3,
} from '@science/astro';
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  ClampToEdgeWrapping,
  Color,
  DataTexture,
  DoubleSide,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  RepeatWrapping,
  RingGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from 'three';

import { SOLAR_COLOR, textureUrl } from '@/lib/solar';

import { orbitGeometry, starColor } from '../space/geometry';
import { attachInput, watchVisibility } from '../space/input';
import { clamp, flightAt, mix, mixLog, wrapPi } from '../space/math';
import { placeLabel } from '../space/ui';
import {
  airFrag,
  beltFrag,
  beltVert,
  bodyVert,
  glowFrag,
  glowVert,
  orbitFrag,
  orbitVert,
  planetFrag,
  ringFrag,
  skyFrag,
  skyVert,
  starFrag,
  starVert,
  sunFrag,
} from './shaders';

/** Điểm nhìn: một thiên thể, hoặc 'all' là toàn cảnh (tâm ở Mặt Trời) */
export type Focus = SolarBodyId | 'all';

export interface SolarScene {
  setFocus: (f: Focus) => void;
  setTrueScale: (on: boolean) => void;
  setRate: (daysPerSecond: number) => void;
  setPlaying: (on: boolean) => void;
  setOrbits: (on: boolean) => void;
  setLabels: (on: boolean) => void;
  /** Phần bên phải khung bị bảng thông tin che (px): đẩy tâm nhìn sang trái */
  setInset: (px: number) => void;
  goTo: (jd: number) => void;
  zoomBy: (factor: number) => void;
  rotateBy: (dx: number, dy: number) => void;
  dispose: () => void;
}

export interface SolarSceneOptions {
  jd: number;
  focus: Focus;
  trueScale: boolean;
  rate: number;
  playing: boolean;
  /** Nhãn DOM của từng thiên thể, cảnh tự đặt vị trí mỗi khung hình */
  labels: ReadonlyMap<SolarBodyId, HTMLElement>;
  onPick: (id: SolarBodyId) => void;
  /** Vài lần mỗi giây: ngày đang xem */
  onTick: (jd: number) => void;
}

/** Đơn vị cảnh cho 1 AU (tỉ lệ thật); ở chế độ dễ nhìn, bán trục a AU vẽ thành UNIT·√a */
const UNIT = 13;
const AU_KM = 149_597_870.7;
/** Khoảng cách camera – điểm nhìn sau khi thu phóng cảnh, không đổi */
const VIEW = 10;
/** Giới hạn của phần tử quỹ đạo gần đúng; ra ngoài thì dừng đồng hồ */
const JD_MIN = 2378497; // 1800
const JD_MAX = 2469808; // 2050

/** Khoảng cách vệ tinh ở chế độ dễ nhìn, tính theo bán kính hành tinh mẹ */
const MOON_SHOW: Record<SatelliteId, number> = {
  moon: 2,
  io: 1.75,
  europa: 2.15,
  ganymede: 2.7,
  callisto: 3.3,
  enceladus: 2.6,
  titan: 3.15,
  iapetus: 4.3,
  charon: 2.9,
};

/** Khí quyển: màu, độ cao quầng (theo bán kính), độ sáng quầng, độ đậm ở rìa đĩa */
const AIR: Partial<Record<SolarBodyId, [string, number, number, number]>> = {
  venus: ['#ffdf9e', 0.045, 0.8, 0.8],
  earth: ['#4d9bff', 0.045, 1, 1],
  mars: ['#ffb48a', 0.022, 0.45, 0.5],
  jupiter: ['#f2d3ae', 0.014, 0.25, 0.4],
  saturn: ['#f6e2b4', 0.014, 0.25, 0.4],
  uranus: ['#bdf3f4', 0.028, 0.6, 0.75],
  neptune: ['#7fb4ff', 0.03, 0.7, 0.85],
  titan: ['#ffb765', 0.07, 0.9, 1.1],
  pluto: ['#9cc4ff', 0.03, 0.22, 0.12],
};
/** Độ gồ ghề của bề mặt đá, băng */
const BUMP: Partial<Record<SolarBodyId, number>> = {
  mercury: 1.2,
  mars: 0.9,
  moon: 1.1,
  io: 1,
  europa: 0.7,
  ganymede: 0.9,
  callisto: 1,
  pluto: 0.8,
  charon: 0.8,
  enceladus: 0.8,
  iapetus: 0.7,
};
/** Hành tinh khí: chi tiết là dòng chảy của mây chứ không phải địa hình */
const GAS = new Set<SolarBodyId>(['venus', 'jupiter', 'saturn', 'uranus', 'neptune', 'titan']);
const HI_WIDTH: Partial<Record<SolarBodyId, number>> = {
  sun: 2048,
  mercury: 4096,
  venus: 2048,
  earth: 4096,
  mars: 4096,
  jupiter: 4096,
  saturn: 2048,
  neptune: 2048,
  moon: 4096,
  io: 1440,
  europa: 1440,
  ganymede: 1440,
  callisto: 1440,
  pluto: 1440,
  charon: 1440,
  enceladus: 1440,
  iapetus: 1440,
};
/** Vành: mép trong và ngoài của ảnh, theo bán kính trung bình của Sao Thổ (khớp khe Cassini và mép vành A) */
const RING_RANGE = new Vector2(1.157, 2.327);

/** Hoàng đạo (z lên cực Bắc hoàng đạo) → three.js (y lên) */
const toScene = (v: Vec3, out: Vector3) => out.set(v[0], v[2], -v[1]);
const planetOf = (id: SolarBodyId): OrbiterId | null => {
  const { parent } = SOLAR_BODIES[id];
  return parent === null ? null : ((parent === 'sun' ? id : parent) as OrbiterId);
};

/** Bán kính vẽ: R^0,45 ở chế độ dễ nhìn (Trái Đất = 0,58), thật thì theo cùng thước với khoảng cách */
function radiusOf(id: SolarBodyId, k: number) {
  const km = SOLAR_BODIES[id].radiusKm;
  const { parent } = SOLAR_BODIES[id];
  const planet = (r: number) => 0.58 * (r / 6371) ** 0.45;
  let nice = id === 'sun' ? 3 : planet(km);
  // Vệ tinh so với hành tinh mẹ, nén ít hơn để còn thấy nó nhỏ hẳn
  if (parent && parent !== 'sun') {
    const home = SOLAR_BODIES[parent].radiusKm;
    nice = planet(home) * (km / home) ** 0.6;
  }
  return mixLog(nice, (km / AU_KM) * UNIT, k);
}

/** Hạt ngẫu nhiên có hạt giống để lần nào mở cũng giống nhau */
function beltGeometry(
  count: number,
  seed: number,
  pickA: (u: () => number) => number,
  ecc: number,
  inc: number
) {
  let s = seed;
  const u = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  const orbit = new Float32Array(count * 4);
  const plane = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    orbit.set([pickA(u), u() * ecc, u() * 2 * Math.PI, u() ** 2], i * 4);
    plane.set([(u() + u() - 1) * inc, u() * 2 * Math.PI], i * 2);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute('aOrbit', new BufferAttribute(orbit, 4));
  g.setAttribute('aPlane', new BufferAttribute(plane, 2));
  return g;
}

/** Vành đai chính, chừa các khe Kirkwood nơi Sao Mộc quét sạch */
const asteroidA = (u: () => number) => {
  for (;;) {
    const a = 2.1 + (u() + u()) * 0.6;
    if ([2.5, 2.82, 2.96].every((gap) => Math.abs(a - gap) > 0.025)) return a;
  }
};
const kuiperA = (u: () => number) => (u() < 0.3 ? 39.4 + u() * 0.5 : 41.5 + (u() + u()) * 3.2);

interface Body {
  id: SolarBodyId;
  mesh: Mesh<SphereGeometry, ShaderMaterial>;
  air: Mesh<SphereGeometry, ShaderMaterial> | null;
  orbit: Mesh<BufferGeometry, ShaderMaterial> | null;
  /** Vị trí trong cảnh (gốc ở Mặt Trời), số thực 64 bit */
  pos: Vector3;
  radius: number;
  /** Vị trí trong hệ camera, sau khi thu phóng */
  view: Vector3;
  /** Đồng hồ tự quay và đồng hồ quỹ đạo (vệ tinh) chậm lại bao nhiêu ngày so với lịch */
  spinLag: number;
  orbitLag: number;
  hi: boolean;
  labelW: number;
}

export function createSolarScene(host: HTMLElement, opts: SolarSceneOptions): SolarScene {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new WebGLRenderer({
    antialias: true,
    logarithmicDepthBuffer: true,
    powerPreference: 'high-performance',
  });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 1);
  const canvas = renderer.domElement;
  canvas.style.cssText = 'position:absolute;inset:0;display:block;touch-action:none';
  host.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.01, 1e9);
  const disposables: Array<{ dispose: () => void }> = [];
  const own = <T extends { dispose: () => void }>(x: T): T => {
    disposables.push(x);
    return x;
  };

  // ---------- Ảnh bề mặt ----------
  const loader = new TextureLoader();
  let disposed = false;
  const solid = (css: string) => {
    const c = new Color(css);
    const px = new Uint8Array([c.r, c.g, c.b, 1].map((v) => Math.round(v * 255)));
    const tex = own(new DataTexture(px, 1, 1));
    tex.needsUpdate = true;
    return tex;
  };
  const load = (file: string, use: (t: Texture) => void) => {
    loader.load(
      textureUrl(file),
      (t) => {
        if (disposed) return t.dispose();
        t.colorSpace = SRGBColorSpace;
        t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        // Chỉ lặp theo chiều ngang: bản đồ nối liền ở kinh độ 180°
        t.wrapS = RepeatWrapping;
        own(t);
        use(t);
      },
      undefined,
      () => {
        // Thiếu ảnh (mất mạng): vẫn còn màu trơn của thiên thể
      }
    );
  };

  // ---------- Thiên thể ----------
  const sphere = own(new SphereGeometry(1, 128, 64));
  const orbitGeo = own(orbitGeometry());
  const bodies = new Map<SolarBodyId, Body>();
  const black = solid('#000000');
  const material = (p: ConstructorParameters<typeof ShaderMaterial>[0]) =>
    own(new ShaderMaterial(p));

  for (const id of SOLAR_BODY_IDS) {
    const air = AIR[id];
    const color = new Color(SOLAR_COLOR[id]);
    const mat =
      id === 'sun'
        ? material({
            vertexShader: bodyVert,
            fragmentShader: sunFrag,
            uniforms: { uMap: { value: solid(SOLAR_COLOR.sun) }, uTime: { value: 0 } },
          })
        : material({
            vertexShader: bodyVert,
            fragmentShader: planetFrag,
            defines: {
              ...(id === 'earth' ? { EARTH: '' } : {}),
              ...(id === 'saturn' ? { RING: '' } : {}),
              ...(GAS.has(id) ? { GAS: '' } : {}),
            },
            uniforms: {
              uMap: { value: solid(SOLAR_COLOR[id]) },
              uSun: { value: new Vector3() },
              uPole: { value: new Vector3(0, 1, 0) },
              uAir: { value: new Color(air?.[0] ?? '#000000') },
              uAirPower: { value: air?.[3] ?? 0 },
              uBump: { value: BUMP[id] ?? 0 },
              uTexel: { value: new Vector2(1 / 1024, 1 / 512) },
              uWrap: { value: air && id !== 'mars' && id !== 'earth' ? 0.12 : 0.02 },
              uNight: { value: black },
              uClouds: { value: black },
              uCloudShift: { value: 0 },
              uRing: { value: black },
              uCenter: { value: new Vector3() },
              uRadius: { value: 1 },
              uRingRange: { value: RING_RANGE },
              uTime: { value: 0 },
              uDetail: { value: 0 },
              uOcc: { value: Array.from({ length: 4 }, () => new Vector4(0, 0, 0, 0)) },
              uSunAngle: { value: 0 },
            },
          });
    const mesh = new Mesh(sphere, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);

    let halo: Body['air'] = null;
    if (air) {
      halo = new Mesh(
        sphere,
        material({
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
            uHeight: { value: air[1] },
            uPole: { value: new Vector3() },
            uStretch: { value: 1 / (1 - SOLAR_BODIES[id].flattening) - 1 },
            uAir: { value: new Color(air[0]) },
            uAirPower: { value: air[2] },
          },
        })
      );
      halo.frustumCulled = false;
      halo.renderOrder = 3;
      scene.add(halo);
    }

    let orbit: Body['orbit'] = null;
    if (id !== 'sun') {
      orbit = new Mesh(
        orbitGeo,
        material({
          vertexShader: orbitVert,
          fragmentShader: orbitFrag,
          transparent: true,
          depthWrite: false,
          side: DoubleSide,
          uniforms: {
            uCenter: { value: new Vector3() },
            uPv: { value: new Vector3() },
            uQv: { value: new Vector3() },
            uE: { value: 0 },
            uPixel: { value: new Vector2() },
            uWidth: { value: SOLAR_BODIES[id].parent === 'sun' ? 1.7 : 1.3 },
            uColor: { value: color },
            uOpacity: { value: 0 },
          },
        })
      );
      orbit.frustumCulled = false;
      orbit.renderOrder = 1;
      scene.add(orbit);
    }

    bodies.set(id, {
      id,
      mesh,
      air: halo,
      orbit,
      pos: new Vector3(),
      radius: 1,
      view: new Vector3(),
      spinLag: 0,
      orbitLag: 0,
      hi: false,
      labelW: 0,
    });
    load(`${id}.webp`, (t) => {
      // Bản nét có thể về trước nếu người xem bay tới ngay
      if (!mat.userData.hi) mat.uniforms.uMap!.value = t;
    });
  }
  const sunBody = bodies.get('sun')!;
  const earthU = bodies.get('earth')!.mesh.material.uniforms;
  load('earth-night.webp', (t) => (earthU.uNight!.value = t));
  load('earth-clouds.webp', (t) => (earthU.uClouds!.value = t));

  const loadHi = (id: SolarBodyId) => {
    const b = bodies.get(id)!;
    const w = HI_WIDTH[id];
    if (b.hi || !w) return;
    b.hi = true;
    const u = b.mesh.material.uniforms;
    load(`${id}-hi.webp`, (t) => {
      b.mesh.material.userData.hi = true;
      u.uMap!.value = t;
      // Bước lấy mẫu gồ ghề không nhỏ hơn 1/2048: nhỏ quá thì chỉ còn nhiễu nén ảnh
      if (u.uTexel) (u.uTexel.value as Vector2).set(1 / Math.min(w, 2048), 2 / Math.min(w, 2048));
    });
    if (id === 'earth') {
      load('earth-night-hi.webp', (t) => (earthU.uNight!.value = t));
      load('earth-clouds-hi.webp', (t) => (earthU.uClouds!.value = t));
    }
  };

  // Vành Sao Thổ
  const saturn = bodies.get('saturn')!;
  const ringMat = material({
    vertexShader: bodyVert,
    fragmentShader: ringFrag,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    uniforms: {
      uRing: { value: black },
      uSun: { value: new Vector3() },
      uPole: { value: new Vector3() },
      uCenter: { value: new Vector3() },
      uRadius: { value: 1 },
      uRingRange: { value: RING_RANGE },
    },
  });
  const ring = new Mesh(own(new RingGeometry(RING_RANGE.x, RING_RANGE.y, 256, 1)), ringMat);
  ring.frustumCulled = false;
  ring.renderOrder = 2;
  scene.add(ring);
  load('saturn-ring.webp', (t) => {
    t.wrapS = ClampToEdgeWrapping;
    ringMat.uniforms.uRing!.value = t;
    saturn.mesh.material.uniforms.uRing!.value = t;
  });

  // Quầng Mặt Trời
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
  const glow = new Mesh(own(new PlaneGeometry(2, 2)), glowMat);
  glow.frustumCulled = false;
  glow.renderOrder = 4;
  scene.add(glow);

  // Hai vành đai tiểu thiên thể
  const belts = (
    [
      [beltGeometry(3200, 7, asteroidA, 0.16, 0.24), '#cdb79c', 0.75],
      [beltGeometry(2600, 11, kuiperA, 0.14, 0.3), '#8fb0d8', 0.5],
    ] as const
  ).map(([geo, color, opacity]) => {
    const mat = material({
      vertexShader: beltVert,
      fragmentShader: beltFrag,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uSun: { value: new Vector3() },
        uDays: { value: 0 },
        uUnit: { value: UNIT },
        uSquash: { value: -0.5 },
        uPx: { value: 1.5 * dpr },
        uColor: { value: new Color(color) },
        uOpacity: { value: opacity },
      },
    });
    const pts = new Points(own(geo), mat);
    pts.frustumCulled = false;
    scene.add(pts);
    return { mat, opacity };
  });

  // ---------- Bầu trời ----------
  const ecl = (lon: number, lat: number) => {
    const l = (lon * Math.PI) / 180;
    const b = (lat * Math.PI) / 180;
    return toScene(
      [Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l), Math.sin(b)],
      new Vector3()
    );
  };
  const sky = new Mesh(
    own(new SphereGeometry(1, 48, 32)),
    material({
      vertexShader: skyVert,
      fragmentShader: skyFrag,
      side: BackSide,
      depthTest: false,
      depthWrite: false,
      // Cực Bắc và tâm thiên hà, toạ độ hoàng đạo J2000
      uniforms: {
        uGalPole: { value: ecl(180.02, 29.81) },
        uGalCenter: { value: ecl(266.84, -5.54) },
      },
    })
  );
  sky.frustumCulled = false;
  // Cảnh riêng, vẽ trước để mọi thiên thể đè lên
  const skyScene = new Scene();
  skyScene.add(sky);

  const abort = new AbortController();
  fetch(textureUrl('stars.json'), { signal: abort.signal })
    .then((r) =>
      r.ok ? (r.json() as Promise<number[]>) : Promise.reject(new Error(String(r.status)))
    )
    .then((flat) => {
      if (disposed) return;
      const n = flat.length / 4;
      const position = new Float32Array(n * 3);
      const color = new Float32Array(n * 3);
      const mag = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        ecl(flat[i * 4]!, flat[i * 4 + 1]!).toArray(position, i * 3);
        mag[i] = flat[i * 4 + 2]!;
        color.set(starColor(flat[i * 4 + 3]!), i * 3);
      }
      const g = own(new BufferGeometry());
      g.setAttribute('position', new BufferAttribute(position, 3));
      g.setAttribute('aColor', new BufferAttribute(color, 3));
      g.setAttribute('aMag', new BufferAttribute(mag, 1));
      const pts = new Points(
        g,
        material({
          vertexShader: starVert,
          fragmentShader: starFrag,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          blending: AdditiveBlending,
          uniforms: { uPx: { value: dpr } },
        })
      );
      pts.frustumCulled = false;
      skyScene.add(pts);
    })
    .catch(() => {
      // Không tải được danh sách sao: nền chỉ còn dải Ngân Hà
    });
  // ---------- Trạng thái ----------
  let jd = opts.jd;
  let rate = opts.rate;
  let playing = opts.playing;
  let focus: Focus = opts.focus;
  let k = opts.trueScale ? 1 : 0;
  let kTarget = k;
  let showOrbits = 1;
  let orbitsTarget = 1;
  let showLabels = true;
  let inset = 0;
  let insetTarget = 0;
  let width = 1;
  let height = 1;
  let time = 0;
  let touched = false;

  const tmp = new Vector3();
  const tmp2 = new Vector3();
  const focusPos = new Vector3();
  /** Phần còn lại của quãng bay: điểm nhìn = vị trí thiên thể mới + offset, offset tiến về 0 */
  const offset = new Vector3();
  const offsetFrom = new Vector3();
  let flight: {
    t: number;
    logFrom: number;
    logPeak: number;
    logTo: number;
    th0: number;
    ph0: number;
    th1: number;
    ph1: number;
  } | null = null;

  const anchor = (): Body => bodies.get(focus === 'all' ? 'sun' : focus)!;
  const outerOrbit = (kk: number) => mixLog(UNIT * Math.sqrt(30.07), UNIT * 30.07, kk);
  const overview = (kk: number) => {
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const aspect = Math.max(0.3, (width - insetTarget) / height);
    return outerOrbit(kk) * 0.93 * Math.max(1 / (half * aspect) + 0.55, 0.6 / half);
  };
  /** Khoảng cách đẹp để ngắm một thiên thể */
  const niceDistance = (f: Focus, kk: number) => {
    if (f === 'all') return overview(kk);
    const r = radiusOf(f, kk);
    return r * (f === 'saturn' ? 8.2 : f === 'sun' ? 6 : 5.2);
  };
  const minDistance = () => anchor().radius * 1.5;
  const maxDistance = () => outerOrbit(k) * 9;

  // Góc camera (theta quanh trục hoàng đạo, phi từ cực Bắc), giá trị hiện tại và đích
  let theta = -0.9;
  let phi = 1.16;
  let logD = 0;
  let thetaT = theta;
  let phiT = phi;
  let logDT = 0;

  /** Tính vị trí mọi thiên thể tại thời điểm hiện tại, tỉ lệ k */
  const place = () => {
    for (const id of ORBITER_IDS) {
      const b = bodies.get(id)!;
      const st = orbitState(id, jd);
      const scale = mixLog(UNIT / Math.sqrt(st.a), UNIT, k);
      toScene(orbitPoint(st), b.pos).multiplyScalar(scale);
      const u = b.orbit!.material.uniforms;
      toScene(st.p, u.uPv!.value as Vector3).multiplyScalar(scale);
      toScene(st.q, u.uQv!.value as Vector3).multiplyScalar(scale);
      u.uE!.value = st.E;
    }
    for (const b of bodies.values()) b.radius = radiusOf(b.id, k);
    for (const id of SATELLITE_IDS) {
      const b = bodies.get(id)!;
      const { parent, distanceKm } = SOLAR_BODIES[id];
      const home = bodies.get(parent!)!;
      const t = jd - b.orbitLag;
      const dist = mixLog(MOON_SHOW[id] * home.radius, (distanceKm! / AU_KM) * UNIT, k);
      const p = b.orbit!.material.uniforms.uPv!.value as Vector3;
      const q = b.orbit!.material.uniforms.uQv!.value as Vector3;
      toScene(satelliteDirection(id, t), p);
      // Mặt phẳng quỹ đạo tức thời: hướng đi tới, vuông góc với hướng ra vệ tinh
      toScene(satelliteDirection(id, t + SOLAR_BODIES[id].orbitDays! / 400), q);
      q.addScaledVector(p, -q.dot(p)).normalize().multiplyScalar(dist);
      p.multiplyScalar(dist);
      b.pos.copy(home.pos).add(p);
    }
  };

  /** Góc phi để nhìn vành Sao Thổ chếch khoảng 17°, từ phía mặt vành đang được chiếu sáng */
  const ringView = (th: number, b: Body) => {
    const axis = toScene(bodyAxes('saturn', jd).pole, new Vector3());
    const lit = axis.dot(b.pos) < 0 ? 1 : -1;
    let best = 1.22;
    let miss = Infinity;
    for (let ph = 0.6; ph < 2.55; ph += 0.02) {
      const d = Math.abs(tmp.setFromSphericalCoords(1, ph, th).dot(axis) * lit - 0.29);
      if (d < miss) {
        miss = d;
        best = ph;
      }
    }
    return best;
  };

  const flyTo = (next: Focus) => {
    place();
    focusPos.copy(anchor().pos).add(offset);
    focus = next;
    const b = anchor();
    offset.copy(focusPos).sub(b.pos);
    offsetFrom.copy(offset);
    if (next !== 'all') loadHi(next);
    const to = Math.log(niceDistance(next, k));
    // Góc đến: mặt được chiếu sáng, hơi chếch để thấy đường sáng tối
    let th1 = theta;
    let ph1 = next === 'all' ? 1.16 : 1.3;
    if (next !== 'all' && next !== 'sun') {
      const toSun = Math.atan2(-b.pos.x, -b.pos.z);
      const side = wrapPi(theta - toSun) >= 0 ? 1 : -1;
      th1 = theta + wrapPi(toSun + side * 0.8 - theta);
      if (next === 'saturn') ph1 = ringView(th1, b);
    }
    if (reduce) {
      offset.set(0, 0, 0);
      flight = null;
      logD = logDT = to;
      theta = thetaT = th1;
      phi = phiT = ph1;
      return;
    }
    const peak = Math.log(Math.max(Math.exp(logD), Math.exp(to), offset.length() * 1.15));
    flight = { t: 0, logFrom: logD, logPeak: peak, logTo: to, th0: theta, ph0: phi, th1, ph1 };
  };

  // Góc mở đầu
  const resize = () => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height);
    camera.aspect = width / height;
    // Màn hình hẹp: mở góc nhìn cho đỡ chật
    camera.fov = camera.aspect < 0.9 ? 52 : 42;
  };
  resize();
  place();
  logD = logDT = Math.log(niceDistance('all', k) * (reduce ? 1 : 1.9));
  {
    const start = focus;
    focus = 'all';
    if (start !== 'all') flyTo(start);
    else logDT = Math.log(niceDistance('all', k));
  }

  // ---------- Vẽ ----------
  const right = new Vector3();
  const up = new Vector3();
  const back = new Vector3();
  const pole = new Vector3();
  const toView = (v: Vector3, out: Vector3) => out.copy(v).applyMatrix4(camera.matrixWorldInverse);

  let last = performance.now();
  let lastTick = 0;
  let raf = 0;
  let visible = true;

  const advance = (dt: number) => {
    if (!playing) return;
    const before = heading();
    const step = rate * dt;
    const next = clamp(jd + step, JD_MIN, JD_MAX);
    const moved = next - jd;
    jd = next;
    // Đi nhanh thì chuyển động tự quay và vệ tinh bị nháy: giữ tối đa một vòng mỗi 12 giây (vệ tinh: 8 giây)
    for (const b of bodies.values()) {
      const s = SOLAR_BODIES[b.id];
      b.spinLag += Math.max(0, moved - (Math.abs(s.rotationHours) / 24 / 12) * dt);
      if (s.parent !== 'sun' && s.orbitDays)
        b.orbitLag += Math.max(0, moved - (s.orbitDays / 8) * dt);
    }
    // Bay cùng hành tinh: xoay theo nó để hướng nắng trong khung hình không đổi
    const turn = wrapPi(heading() - before);
    theta += turn;
    thetaT += turn;
    if (flight) {
      flight.th0 += turn;
      flight.th1 += turn;
    }
  };
  /** Góc nhìn từ Mặt Trời tới hành tinh đang theo dõi */
  const heading = () => {
    const p = focus === 'all' ? null : planetOf(focus);
    if (!p) return 0;
    const [x, y] = orbitPoint(orbitState(p, jd));
    return Math.atan2(x, -y);
  };

  const updateCamera = (dt: number) => {
    const damp = 1 - Math.exp(-dt * (reduce ? 60 : 9));
    if (flight) {
      flight.t = Math.min(1, flight.t + dt / 2.8);
      const f = flightAt(flight.t, flight.logFrom, flight.logPeak, flight.logTo);
      offset.copy(offsetFrom).multiplyScalar(1 - f.pan);
      logD = f.logD;
      theta = mix(flight.th0, flight.th1, f.turn);
      phi = mix(flight.ph0, flight.ph1, f.turn);
      logDT = logD;
      thetaT = theta;
      phiT = phi;
      if (flight.t >= 1) {
        offset.set(0, 0, 0);
        flight = null;
      }
    } else {
      if (!touched && !reduce && focus === 'all') thetaT += dt * 0.012;
      logDT = clamp(logDT, Math.log(minDistance()), Math.log(maxDistance()));
      theta += (thetaT - theta) * damp;
      phi += (phiT - phi) * damp;
      // Lúc mở trang, tiến vào chậm hơn cho có nhịp
      logD += (logDT - logD) * (touched ? damp : 1 - Math.exp(-dt * 1.6));
    }
    inset += (insetTarget - inset) * damp;
    focusPos.copy(anchor().pos).add(offset);

    camera.position.setFromSphericalCoords(VIEW, phi, theta);
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(width, height, inset / 2, 0, width, height);
    camera.updateMatrixWorld();
  };

  /** Những thiên thể có thể che nắng cho nhau: hành tinh và các vệ tinh của nó */
  const familyOf = (b: Body) => {
    const home = planetOf(b.id);
    return [...bodies.values()].filter((o) => o !== b && o.id !== 'sun' && planetOf(o.id) === home);
  };
  const families = new Map([...bodies.values()].map((b) => [b, familyOf(b)]));
  const updateDetail = (b: Body, S: number, focal: number) => {
    const u = b.mesh.material.uniforms;
    const r = b.radius * S;
    const px = (r / Math.max(b.view.length() - r, 1e-3)) * focal;
    // Một điểm ảnh của bản đồ phóng to hơn điểm ảnh màn hình thì thêm dần chi tiết sinh tự động
    u.uDetail!.value = clamp((px * dpr * Math.PI) / (HI_WIDTH[b.id] ?? 1024) - 0.5, 0, 1);
    u.uTime!.value = time;
    const home = planetOf(b.id)!;
    const [x, y, z] = orbitPoint(orbitState(home, jd));
    // Bán kính góc thật của Mặt Trời quyết định bóng nét hay nhoè
    u.uSunAngle!.value = 696_000 / AU_KM / Math.hypot(x, y, z);
    const occ = u.uOcc!.value as Vector4[];
    // Ở chế độ dễ nhìn Mặt Trăng quá gần và quá to, bóng sẽ quét qua Trái Đất mỗi tháng: chỉ bật ở tỉ lệ thật
    const real = home === 'earth' || home === 'pluto' ? k > 0.98 : true;
    const near = families.get(b)!;
    occ.forEach((v, i) => {
      const o = near[i];
      if (o && real) v.set(o.view.x, o.view.y, o.view.z, o.radius * S);
      else v.set(0, 0, 0, 0);
    });
  };

  const updateScene = () => {
    const S = VIEW / Math.exp(logD);
    const sunView = toView(tmp.copy(sunBody.pos).sub(focusPos).multiplyScalar(S), new Vector3());
    const pixel = new Vector2(2 / width, 2 / height);
    const focal = height / 2 / Math.tan((camera.fov * Math.PI) / 360);
    const followed = focus === 'all' ? null : focus;
    const homePlanet = followed ? planetOf(followed) : null;

    for (const b of bodies.values()) {
      const r = b.radius * S;
      const { flattening } = SOLAR_BODIES[b.id];
      b.mesh.position.copy(b.pos).sub(focusPos).multiplyScalar(S);
      b.mesh.scale.set(r, r * (1 - flattening), r);
      const t = SOLAR_BODIES[b.id].parent === 'sun' || b.id === 'sun' ? b.spinLag : b.orbitLag;
      const axes = bodyAxes(b.id, jd - t);
      toScene(axes.meridian, right);
      toScene(axes.pole, up);
      back.crossVectors(right, up);
      b.mesh.matrix.makeBasis(right, up, back);
      b.mesh.quaternion.setFromRotationMatrix(b.mesh.matrix);
      toView(b.mesh.position, b.view);
      const u = b.mesh.material.uniforms;
      pole.copy(up).transformDirection(camera.matrixWorldInverse);
      if (b.id !== 'sun') {
        (u.uSun!.value as Vector3).copy(sunView);
        (u.uPole!.value as Vector3).copy(pole);
        (u.uCenter!.value as Vector3).copy(b.view);
        u.uRadius!.value = r;
      }
      if (b.air) {
        const a = b.air.material.uniforms;
        b.air.position.copy(b.mesh.position);
        b.air.quaternion.copy(b.mesh.quaternion);
        b.air.scale.copy(b.mesh.scale).multiplyScalar(1 + (a.uHeight!.value as number));
        (a.uSun!.value as Vector3).copy(sunView);
        (a.uCenter!.value as Vector3).copy(b.view);
        (a.uPole!.value as Vector3).copy(pole);
        a.uRadius!.value = r;
      }
      if (b.id === 'saturn') {
        ring.position.copy(b.mesh.position);
        ring.scale.setScalar(r);
        // Mặt vành (trục z của RingGeometry) trùng xích đạo
        ring.matrix.makeBasis(right, back.negate(), up);
        ring.quaternion.setFromRotationMatrix(ring.matrix);
        const g = ringMat.uniforms;
        (g.uSun!.value as Vector3).copy(sunView);
        (g.uPole!.value as Vector3).copy(pole);
        (g.uCenter!.value as Vector3).copy(b.view);
        g.uRadius!.value = r;
      }
      if (b.orbit) {
        const o = b.orbit.material.uniforms;
        (o.uCenter!.value as Vector3).copy(b.view);
        (o.uPixel!.value as Vector2).copy(pixel);
        o.uE!.value = SOLAR_BODIES[b.id].parent === 'sun' ? o.uE!.value : 0;
        // uPv, uQv vừa được place() tính trong cảnh; đổi sang hệ camera
        for (const key of ['uPv', 'uQv'] as const) {
          const v = o[key]!.value as Vector3;
          const len = v.length();
          v.transformDirection(camera.matrixWorldInverse).multiplyScalar(len * S);
        }
        let alpha = b.id === followed ? 0.4 : 0.85;
        if (SOLAR_BODIES[b.id].parent !== 'sun') {
          // Quỹ đạo vệ tinh chỉ hiện khi hệ của nó đủ lớn trên màn hình
          const size = ((o.uPv!.value as Vector3).length() / Math.max(0.01, -b.view.z)) * focal;
          alpha *= clamp((size - 26) / 50, 0, 1) * 0.7;
        } else if (homePlanet) alpha *= b.id === homePlanet ? 1 : 0.6;
        o.uOpacity!.value = alpha * showOrbits;
        b.orbit.visible = (o.uOpacity!.value as number) > 0.004;
      }
    }

    for (const b of bodies.values()) if (b.id !== 'sun') updateDetail(b, S, focal);

    const sunR = sunBody.radius * S;
    const sunDist = Math.max(0.01, sunView.length());
    // Từ xa Mặt Trời nhỏ hơn một điểm ảnh nhưng vẫn chói: quầng không nhỏ hơn một cỡ nhìn thấy được
    const size = Math.max(sunR * 5, sunDist * 0.055);
    glowMat.uniforms.uSize!.value = size;
    glowMat.uniforms.uDisc!.value = clamp(sunR / size, 0.004, 0.2);
    glowMat.uniforms.uTime!.value = time;
    (glowMat.uniforms.uCenter!.value as Vector3).copy(sunView);
    sunBody.mesh.material.uniforms.uTime!.value = time;
    earthU.uCloudShift!.value = (time * 0.0004) % 1;

    for (const { mat, opacity } of belts) {
      (mat.uniforms.uSun!.value as Vector3).copy(sunView);
      mat.uniforms.uDays!.value = jd - J2000;
      mat.uniforms.uUnit!.value = UNIT * S;
      mat.uniforms.uSquash!.value = -0.5 * (1 - k);
      mat.uniforms.uOpacity!.value = opacity * (homePlanet ? 0.55 : 1);
    }
    return { S, focal };
  };

  /** Vị trí trên màn hình của các thiên thể, dùng cho nhãn và để bấm chọn */
  const screen = new Map<
    SolarBodyId,
    { x: number; y: number; r: number; depth: number; hidden: boolean }
  >();
  const PRIORITY: SolarBodyId[] = [
    'sun',
    'earth',
    'jupiter',
    'saturn',
    'mars',
    'neptune',
    'uranus',
    'venus',
    'mercury',
    'pluto',
    ...SATELLITE_IDS,
  ];
  const updateLabels = (S: number, focal: number) => {
    const all = [...bodies.values()];
    for (const b of all) {
      const depth = -b.view.z;
      tmp.copy(b.view).applyMatrix4(camera.projectionMatrix);
      const dist = b.view.length();
      const hidden =
        depth <= 0.01 ||
        all.some((o) => {
          if (o === b) return false;
          const od = o.view.length();
          const r = o.radius * S;
          if (od >= dist || od < r) return false;
          tmp2.crossVectors(b.view, o.view);
          return b.view.dot(o.view) > 0 && tmp2.length() / dist < r;
        });
      screen.set(b.id, {
        x: ((tmp.x + 1) / 2) * width,
        y: ((1 - tmp.y) / 2) * height,
        r: ((b.radius * S) / Math.max(depth, 0.01)) * focal,
        depth,
        hidden,
      });
    }
    const taken: Array<[number, number, number, number]> = [];
    const order = [...new Set(focus === 'all' ? PRIORITY : [focus, ...PRIORITY])];
    for (const id of order) {
      const el = opts.labels.get(id);
      const b = bodies.get(id)!;
      const p = screen.get(id)!;
      if (!el) continue;
      let show =
        showLabels && !p.hidden && p.x > -40 && p.x < width + 40 && p.y > -20 && p.y < height + 20;
      // Nhìn sát thì tên đã có ở bảng thông tin
      if (p.r > height * 0.16) show = false;
      const { parent } = SOLAR_BODIES[id];
      if (show && parent && parent !== 'sun') {
        const home = screen.get(parent)!;
        const gap = Math.hypot(home.x - p.x, home.y - p.y);
        // Nhãn vệ tinh chỉ hiện khi đã phóng to vào hệ của nó
        const spread =
          ((b.orbit!.material.uniforms.uPv!.value as Vector3).length() / Math.max(p.depth, 0.01)) *
          focal;
        if (spread < 60 || gap < home.r) show = false;
      }
      if (show) {
        if (!b.labelW) b.labelW = el.offsetWidth || 60;
        const w = b.labelW / 2 + 3;
        const box: [number, number, number, number] = [
          p.x - w,
          p.y - 8,
          p.x + w,
          p.y + Math.min(p.r, 80) + 26,
        ];
        if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1]))
          show = false;
        else taken.push(box);
      }
      placeLabel(el, show, p.x, p.y, p.r);
    }
  };

  const frame = (now: number) => {
    raf = 0;
    if (disposed || !visible) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduce) time += dt;
    advance(dt);
    // Đổi tỉ lệ: camera co giãn theo để thứ đang ngắm giữ nguyên cỡ trên màn hình
    if (k !== kTarget) {
      const k0 = k;
      const step = reduce ? 1 : dt / 2.6;
      k = kTarget > k ? Math.min(kTarget, k + step) : Math.max(kTarget, k - step);
      const size = (kk: number) =>
        focus === 'all' || focus === 'sun' ? outerOrbit(kk) : radiusOf(focus, kk);
      const d = Math.log(size(k) / size(k0));
      logD += d;
      logDT += d;
      if (flight) {
        flight.logFrom += d;
        flight.logPeak += d;
        flight.logTo += d;
      }
    }
    showOrbits += (orbitsTarget - showOrbits) * (1 - Math.exp(-dt * 8));
    place();
    updateCamera(dt);
    const { S, focal } = updateScene();
    updateLabels(S, focal);
    renderer.autoClear = false;
    renderer.clear();
    renderer.render(skyScene, camera);
    renderer.render(scene, camera);
    if (now - lastTick > 200) {
      lastTick = now;
      opts.onTick(jd);
    }
    raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    if (raf || disposed) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  // ---------- Tương tác ----------
  /** Đang bay mà kéo hoặc cuộn thì chỉnh luôn điểm đến, không cắt ngang quãng bay */
  const rotate = (dx: number, dy: number) => {
    touched = true;
    if (flight) {
      flight.th0 -= dx;
      flight.th1 -= dx;
      flight.ph1 = clamp(flight.ph1 - dy, 0.06, Math.PI - 0.06);
    } else {
      thetaT -= dx;
      phiT = clamp(phiT - dy, 0.06, Math.PI - 0.06);
    }
  };
  const zoom = (f: number) => {
    touched = true;
    const limit = (v: number) => clamp(v, Math.log(minDistance()), Math.log(maxDistance()));
    if (flight) flight.logTo = limit(flight.logTo + Math.log(f));
    else logDT = limit(logDT + Math.log(f));
  };
  const pick = (x: number, y: number, slop: number): SolarBodyId | null => {
    let best: SolarBodyId | null = null;
    let score = Infinity;
    for (const [id, p] of screen) {
      if (p.hidden) continue;
      const gap = Math.hypot(p.x - x, p.y - y) - Math.max(p.r, 2);
      if (gap > slop) continue;
      const s = Math.max(gap, 0) * 1e3 + p.depth * 1e-3;
      if (s < score) {
        score = s;
        best = id;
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

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  // Ra khỏi màn hình hoặc ẩn tab thì ngừng vẽ
  const unwatch = watchVisibility(host, (v) => {
    visible = v;
    if (v) wake();
  });
  wake();

  return {
    setFocus(f) {
      touched = true;
      flyTo(f);
    },
    setTrueScale(on) {
      kTarget = on ? 1 : 0;
    },
    setRate(r) {
      rate = r;
    },
    setPlaying(on) {
      playing = on;
    },
    setOrbits(on) {
      orbitsTarget = on ? 1 : 0;
    },
    setLabels(on) {
      showLabels = on;
    },
    setInset(px) {
      insetTarget = px;
    },
    goTo(next) {
      jd = clamp(next, JD_MIN, JD_MAX);
      for (const b of bodies.values()) b.spinLag = b.orbitLag = 0;
      opts.onTick(jd);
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

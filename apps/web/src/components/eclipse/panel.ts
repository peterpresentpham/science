import {
  Camera,
  type IUniform,
  LinearMipmapLinearFilter,
  Mesh,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from 'three';

import { textureUrl } from '@/lib/solar';

import { screenVert } from '../space/shaders';
import { moonFrag, skyFrag } from './shaders';

type Values = Record<string, number | readonly number[]>;

export interface Panel {
  /** Đặt giá trị uniform và nửa chiều cao khung (theo đơn vị của shader) rồi vẽ */
  draw: (values: Values, halfHeight: number) => void;
  dispose: () => void;
}

const KINDS = {
  sky: {
    frag: skyFrag,
    maps: {},
    vec2: ['uMoonAt'],
    num: ['uMoonR', 'uCovered', 'uAlt'],
  },
  moon: {
    frag: moonFrag,
    maps: { uMap: 'moon' },
    vec2: ['uCenter', 'uMoonAt'],
    num: ['uMoonR', 'uUmbra', 'uPenumbra', 'uDeep'],
  },
} as const;
export type PanelKind = keyof typeof KINDS;

/** Một khung vẽ bằng shader phủ kín: không cần cảnh 3D vì mỗi điểm ảnh tự tính được mình thấy gì */
export function createPanel(host: HTMLElement, kind: PanelKind): Panel {
  const def = KINDS[kind];
  const renderer = new WebGLRenderer({ antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const canvas = renderer.domElement;
  canvas.style.cssText = 'position:absolute;inset:0;display:block;touch-action:none';
  host.prepend(canvas);

  const uniforms: Record<string, IUniform> = {
    uHalf: { value: new Vector2(1, 1) },
    uPixel: { value: 0.01 },
  };
  for (const k of def.vec2) uniforms[k] = { value: new Vector2() };
  for (const k of def.num) uniforms[k] = { value: 0 };

  let last: { values: Values; half: number } | null = null;
  let disposed = false;
  const textures: Texture[] = [];
  const loader = new TextureLoader();
  const load = (key: string, file: string, then?: () => void) =>
    loader.load(
      textureUrl(file),
      (t) => {
        if (disposed) return t.dispose();
        t.colorSpace = SRGBColorSpace;
        t.wrapS = RepeatWrapping;
        t.minFilter = LinearMipmapLinearFilter;
        t.anisotropy = 4;
        textures.push(t);
        uniforms[key]!.value = t;
        render();
        then?.();
      },
      undefined,
      () => {
        // Mất mạng: thiếu bản đồ thì vẫn còn bóng và đường viền
      }
    );

  const scene = new Scene();
  const geometry = new PlaneGeometry(2, 2);
  const material = new ShaderMaterial({
    vertexShader: screenVert,
    fragmentShader: def.frag,
    depthTest: false,
    depthWrite: false,
    uniforms,
  });
  const quad = new Mesh(geometry, material);
  quad.frustumCulled = false;
  scene.add(quad);
  const camera = new Camera();

  function render() {
    if (!last || disposed) return;
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    (uniforms.uHalf!.value as Vector2).set((last.half * w) / h, last.half);
    uniforms.uPixel!.value = (2 * last.half) / (h * renderer.getPixelRatio());
    for (const [k, v] of Object.entries(last.values)) {
      const u = uniforms[k]!;
      if (typeof v === 'number') u.value = v;
      else (u.value as Vector2).fromArray(v as number[]);
    }
    renderer.render(scene, camera);
  }

  for (const [key, name] of Object.entries(def.maps)) {
    const blank = new Texture();
    textures.push(blank);
    uniforms[key] = { value: blank };
    material.uniforms[key] = uniforms[key];
    load(key, `${name}.webp`, () => load(key, `${name}-hi.webp`));
  }

  const ro = new ResizeObserver(() => {
    renderer.setSize(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight));
    render();
  });
  ro.observe(host);
  renderer.setSize(Math.max(1, host.clientWidth), Math.max(1, host.clientHeight));

  return {
    draw(values, half) {
      last = { values, half };
      render();
    },
    dispose() {
      disposed = true;
      ro.disconnect();
      for (const t of textures) t.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}

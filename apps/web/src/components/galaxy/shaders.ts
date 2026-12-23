import { NOISE } from '../space/noise';

/** Toạ độ kpc trong khung thiên hà → điểm trên hình minh hoạ */
const MAP = /* glsl */ `
uniform sampler2D uMap;
uniform float uMapKpc;
vec2 mapUv(vec2 xz) { return vec2(0.5 + xz.x / uMapKpc, 0.5 - xz.y / uMapKpc); }
vec3 mapColor(vec2 xz, float lod) {
  float R = length(xz) / uMapKpc;
  return textureLod(uMap, mapUv(xz), lod).rgb * (1.0 - smoothstep(0.36, 0.485, R));
}
`;

/**
 * Ánh sáng thiên hà theo thể tích: mỗi tia nhìn đi qua đĩa, cộng ánh sáng của hình minh hoạ được "dựng dày" lên
 * và trừ phần bị bụi che. Phân bố theo độ cao là hàm mũ nên mỗi bước tính được tích phân chính xác, vì vậy đĩa mỏng
 * không bị sọc dù số bước ít.
 */
export const galaxyFrag = /* glsl */ `
varying vec2 vNdc;
uniform vec3 uCam;
uniform mat3 uCamRot;
uniform vec4 uProj;
uniform float uTexels;
uniform float uPixelAngle;
uniform float uDust;
uniform float uHaze;
${MAP}
${NOISE}
// Tích phân của exp(-|y|/h) từ 0 tới y
float layer(float y, float h) { return sign(y) * h * (1.0 - exp(-abs(y) / h)); }
float through(float y0, float y1, float dt, float h) {
  float dy = y1 - y0;
  return abs(dy) > h * 0.02 ? (layer(y1, h) - layer(y0, h)) / dy * dt : exp(-abs(y0 + y1) * 0.5 / h) * dt;
}
void main() {
  vec3 rd = normalize(uCamRot * vec3((vNdc.x + uProj.z) / uProj.x, (vNdc.y + uProj.w) / uProj.y, -1.0));
  // Cắt tia với hình trụ bao thiên hà
  const float H = 2.6;
  const float RMAX = 20.5;
  float iy = 1.0 / (abs(rd.y) < 1e-5 ? 1e-5 : rd.y);
  float ta = (-H - uCam.y) * iy;
  float tb = (H - uCam.y) * iy;
  float t0 = max(min(ta, tb), 0.0);
  float t1 = max(ta, tb);
  float A = dot(rd.xz, rd.xz);
  float B = dot(uCam.xz, rd.xz);
  float D = B * B - A * (dot(uCam.xz, uCam.xz) - RMAX * RMAX);
  vec3 light = vec3(0.0);
  vec3 see = vec3(1.0);
  if (D > 0.0) {
    float s = sqrt(D);
    t0 = max(t0, (-B - s) / A);
    t1 = min(t1, (-B + s) / A);
    if (t1 > t0) {
      const int N = 72;
      float jitter = hash31(vec3(gl_FragCoord.xy, 3.0));
      // Đứng trong đĩa thì chia bước dày ở gần, thưa dần ra xa
      float curve = t0 < 0.01 ? 2.2 : 1.0;
      float a = t0;
      vec2 bar = normalize(vec2(0.74, -0.67));
      for (int i = 0; i < N; i++) {
        float b = t0 + (t1 - t0) * pow(min((float(i) + 0.5 + 0.5 * jitter) / float(N), 1.0), curve);
        float dt = b - a;
        float mid = 0.5 * (a + b);
        vec3 p = uCam + rd * mid;
        float y0 = uCam.y + rd.y * a;
        float y1 = uCam.y + rd.y * b;
        a = b;
        // Chọn mức mờ của ảnh theo cỡ điểm ảnh ở khoảng cách đó, không nhỏ hơn bước đi trong mặt đĩa
        float foot = max(mid * uPixelAngle, dt * length(rd.xz) * 0.35);
        float lod = max(0.0, log2(foot * uTexels / uMapKpc));
        vec3 c = mapColor(p.xz, lod);
        vec3 soft = mapColor(p.xz, max(lod, log2(uTexels / 2048.0) + 5.0));
        float R = length(p.xz);
        // Phần phình ở giữa: dày hơn hẳn đĩa, kéo dài theo thanh
        vec2 q = vec2(dot(p.xz, bar), dot(p.xz, vec2(-bar.y, bar.x)));
        float bulge = exp(-pow(length(q * vec2(0.42, 0.95)), 2.0));
        float h = mix(0.13 + 0.006 * R, 0.62, bulge);
        float col = through(y0, y1, dt, h) / (2.0 * h);
        vec3 glow = c * col + soft * through(y0, y1, dt, 0.75) * uHaze;
        // Bụi: vệt tối của hình cộng một lớp mỏng loang lổ ở giữa đĩa
        float ls = dot(soft, vec3(0.33));
        float lane = clamp((ls - dot(c, vec3(0.33))) / max(ls, 0.004), 0.0, 1.0);
        bool inDust = y0 * y1 < 0.0 || min(abs(y0), abs(y1)) < 0.3;
        float clumps = inDust && R < 17.0 ? smoothstep(0.3, 0.75, fbm(vec3(p.xz * 1.7, p.y * 5.0))) : 0.0;
        float dust = (0.5 + 1.6 * lane + 2.4 * clumps) * smoothstep(0.012, 0.09, ls) * (1.0 - 0.55 * bulge);
        float tau = dust * through(y0, y1, dt, 0.085) * uDust;
        vec3 fade = exp(-tau * vec3(0.72, 1.0, 1.35));
        light += see * glow * (0.4 + 0.6 * fade);
        see *= fade;
      }
    }
  }
  gl_FragColor = vec4(light, 1.0);
}
`;

/** Phóng ảnh thiên hà (vẽ ở độ phân giải thấp hơn) ra màn hình, nén dải sáng */
export const screenFrag = /* glsl */ `
varying vec2 vNdc;
uniform sampler2D uImage;
uniform float uExposure;
uniform float uContrast;
${NOISE}
void main() {
  vec3 c = texture2D(uImage, vNdc * 0.5 + 0.5).rgb * uExposure;
  float l = max(max(c.r, c.g), max(c.b, 1e-5));
  c *= pow(l, uContrast - 1.0) * uContrast;
  l = pow(l, uContrast) * uContrast;
  // Nén theo kênh sáng nhất để vùng sáng giữ được màu
  c *= (1.0 - exp(-l)) / l;
  c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 1.3);
  gl_FragColor = vec4(max(c, 0.0) + vec3(0.0006, 0.0008, 0.0018), 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (hash31(vec3(gl_FragCoord.xy, 1.0)) - 0.5) / 255.0;
}
`;

const POINT_FRAG = /* glsl */ `
varying vec3 vC;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = exp(-r * r * 3.4) * (1.0 - smoothstep(0.8, 1.0, r));
  gl_FragColor = vec4(vC * a, 1.0);
  #include <colorspace_fragment>
}
`;
export const pointFrag = POINT_FRAG;

/** Hạt lấp lánh rải theo độ sáng của hình (vị trí tuyệt đối, kpc) */
export const sparkVert = /* glsl */ `
attribute vec3 aColor;
attribute float aSize;
uniform vec3 uFocus;
uniform float uS;
uniform float uPx;
uniform float uFade;
varying vec3 vC;
void main() {
  vec4 mv = viewMatrix * vec4((position - uFocus) * uS, 1.0);
  gl_Position = projectionMatrix * mv;
  float near = clamp(9.0 / max(-mv.z, 0.5), 0.35, 2.2);
  gl_PointSize = uPx * aSize * (1.0 + 0.8 * near);
  vC = aColor * uFade * near;
}
`;

/**
 * Trường sao vô tận quanh điểm nhìn: các hạt nằm trong một khối lập phương lặp lại, độ sáng theo mật độ của
 * thiên hà ở đúng chỗ đó. Hai khối cỡ gấp đôi nhau được trộn dần để phóng to mãi vẫn có sao.
 */
export const fieldVert = /* glsl */ `
uniform vec3 uFocus;
uniform vec3 uCell;
uniform float uL;
uniform float uS;
uniform float uPx;
uniform float uFade;
varying vec3 vC;
${MAP}
void main() {
  vec3 u = fract(position - uCell) - 0.5;
  vec3 p = u * uL;
  vec3 w = uFocus + p;
  vec3 c = mapColor(w.xz, 4.0);
  float density = dot(c, vec3(0.33)) * exp(-abs(w.y) / 0.32);
  float pickMe = fract(position.x * 91.7 + position.y * 37.3 + position.z * 11.9);
  float keep = step(pickMe, density * 9.0);
  float edge = 1.0 - smoothstep(0.32, 0.5, length(u));
  vec4 mv = viewMatrix * vec4(p * uS, 1.0);
  gl_Position = projectionMatrix * mv;
  float rare = pow(fract(pickMe * 57.0 + position.z), 9.0);
  gl_PointSize = uPx * (1.3 + 2.6 * rare) * keep;
  vec3 tint = mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.8, 0.58), fract(position.y * 53.0));
  vC = tint * (0.1 + 0.8 * rare) * edge * keep * uFade;
}
`;

/** Sao thật quanh Mặt Trời: độ sáng biểu kiến tính lại từ chỗ camera đang đứng */
export const nearStarVert = /* glsl */ `
attribute vec3 aColor;
attribute float aAbs;
uniform vec3 uSunRel;
uniform float uS;
uniform float uPx;
uniform float uFade;
uniform vec3 uCamRel;
varying vec3 vC;
void main() {
  vec3 p = position * 0.001 + uSunRel;
  float pc = max(length(p - uCamRel) * 1000.0, 0.0001);
  float m = aAbs + 5.0 * log2(pc / 10.0) * 0.30103;
  float b = pow(10.0, -0.4 * m * 0.6);
  vec4 mv = viewMatrix * vec4(p * uS, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * clamp(1.5 + 5.0 * b, 1.5, 14.0);
  vC = aColor * clamp(0.1 + 3.4 * b, 0.0, 1.6) * uFade;
}
`;

/** Cụm sao cầu: đốm ấm, luôn thấy được */
export const globularVert = /* glsl */ `
uniform vec3 uSunRel;
uniform float uS;
uniform float uPx;
uniform float uFade;
varying vec3 vC;
void main() {
  vec4 mv = viewMatrix * vec4((position + uSunRel) * uS, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * clamp(uS * 0.05 / max(-mv.z, 0.1) * 400.0, 3.4, 26.0);
  vC = vec3(1.0, 0.83, 0.56) * 0.85 * uFade;
}
`;

/** Ảnh thật của một thiên thể, đặt đúng chỗ, viền mờ dần vào nền trời */
export const photoVert = /* glsl */ `
uniform vec3 uCenter;
uniform vec2 uSize;
varying vec2 vQ;
void main() {
  vQ = position.xy;
  vec4 mv = viewMatrix * vec4(uCenter, 1.0);
  mv.xy += position.xy * uSize;
  gl_Position = projectionMatrix * mv;
}
`;
export const photoFrag = /* glsl */ `
uniform sampler2D uPhoto;
uniform float uOpacity;
varying vec2 vQ;
void main() {
  vec3 c = texture2D(uPhoto, vQ * 0.5 + 0.5).rgb;
  float r = length(vQ);
  float mask = 1.0 - smoothstep(0.5, 0.98, r);
  c = max(c - 0.006, 0.0) * mask;
  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)) * 0.7 + 0.3 * mask);
  gl_FragColor *= uOpacity;
  #include <colorspace_fragment>
}
`;

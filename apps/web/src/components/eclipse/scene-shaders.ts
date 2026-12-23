/** Shader của cảnh 3D nhật thực, nguyệt thực. Trục cảnh: x về Mặt Trời, y về cực Bắc hoàng đạo. */

const LOG_VERT_PARS = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_vertex>
`;
const LOG_FRAG_PARS = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_fragment>
`;

/** Phần đĩa Mặt Trời (bán kính a) bị đĩa bán kính b che khi hai tâm cách nhau d */
const COVER = /* glsl */ `
float covered(float d, float a, float b) {
  if (d >= a + b) return 0.0;
  if (d <= abs(a - b)) return b >= a ? 1.0 : (b * b) / (a * a);
  float u = acos(clamp((d * d + a * a - b * b) / (2.0 * d * a), -1.0, 1.0));
  float v = acos(clamp((d * d + b * b - a * a) / (2.0 * d * b), -1.0, 1.0));
  return (a * a * (u - 0.5 * sin(2.0 * u)) + b * b * (v - 0.5 * sin(2.0 * v))) / (3.14159265 * a * a);
}
`;

/** Quả cầu không xoay: hướng trên mặt cầu chính là hướng trong cảnh, chuyện tự quay do ma trận lo */
export const ballVert = /* glsl */ `
${LOG_VERT_PARS}
varying vec3 vDir;
varying vec3 vWorld;
void main() {
  vDir = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
  #include <logdepthbuf_vertex>
}
`;

/**
 * Trái Đất. Mỗi điểm trên mặt đất tự tính xem từ đó thấy Mặt Trời bị che bao nhiêu, theo vị trí thật của Mặt Trời và
 * Mặt Trăng, nên bóng có hình dạng và kích thước thật dù Mặt Trăng trong cảnh được kéo lại gần.
 */
export const earthFrag = /* glsl */ `
${LOG_FRAG_PARS}
varying vec3 vDir;
varying vec3 vWorld;
uniform sampler2D uMap;
uniform sampler2D uNight;
uniform sampler2D uClouds;
uniform mat3 uToEarth;
uniform vec3 uSunAt;
uniform vec3 uMoonAt;
uniform float uSunR;
uniform float uMoonR;
${COVER}
vec4 sphereMap(sampler2D map, vec2 uv) {
  // Đường nối ở kinh tuyến 180°: chọn cách đếm u không bị nhảy để không lộ vệt
  float alt = fract(uv.x + 0.5) - 0.5;
  float u = fwidth(uv.x) <= fwidth(alt) + 1e-5 ? uv.x : alt;
  return texture2D(map, vec2(u, uv.y));
}
void main() {
  #include <logdepthbuf_fragment>
  vec3 up = normalize(uToEarth * vDir);
  vec3 V = uToEarth * normalize(cameraPosition - vWorld);
  float k = 0.99664719;
  float n = 1.0 / sqrt(up.x * up.x + up.y * up.y + k * k * up.z * up.z);
  vec3 at = vec3(up.xy, up.z * k * k) * n;
  vec2 uv = vec2(atan(up.y, up.x) / 6.2831853 + 0.5, asin(clamp(up.z, -1.0, 1.0)) / 3.14159265 + 0.5);
  vec3 albedo = sphereMap(uMap, uv).rgb;
  float ocean = smoothstep(0.02, 0.12, albedo.b - albedo.r) * (1.0 - smoothstep(0.35, 0.6, albedo.r));
  albedo = mix(albedo * 1.3, vec3(0.006, 0.026, 0.075) + albedo * 0.18, ocean);
  float cloud = smoothstep(0.08, 0.75, sphereMap(uClouds, uv).r) * 0.55;
  vec3 s = uSunAt - at;
  vec3 m = uMoonAt - at;
  vec3 L = normalize(s);
  float sr = uSunR / length(s);
  float mr = uMoonR / length(m);
  float d = length(L - normalize(m));
  float cov = covered(d, sr, mr);
  float ndl = dot(up, L);
  float day = smoothstep(-0.03, 0.12, ndl);
  // Mắt nén sáng: chỉ gần vùng toàn phần mới tối hẳn, nhưng vẫn thấy vùng nửa tối sẫm dần
  float lit = pow(max(ndl, 0.0), 0.75) * day * mix(0.012, 1.0, pow(1.0 - cov, 1.35));
  vec3 H = normalize(L + V);
  float gloss = pow(max(dot(up, H), 0.0), 60.0) * 0.35 * ocean * (1.0 - cloud);
  vec3 color = mix(albedo, vec3(1.0), cloud) * lit * 1.2 + vec3(1.0, 0.88, 0.7) * gloss * lit;
  vec3 lamps = max(sphereMap(uNight, uv).rgb - vec3(0.012, 0.014, 0.03), 0.0);
  float dark = max(1.0 - smoothstep(-0.16, 0.04, ndl), smoothstep(0.985, 1.0, cov));
  color += lamps * vec3(1.0, 0.76, 0.44) * 3.0 * dark * (1.0 - cloud);
  color += mix(albedo, vec3(0.5), cloud) * 0.01;
  // Ranh giới vùng nửa tối và vùng tối (hoặc vùng hình khuyên)
  float w = max(fwidth(d), 1e-7);
  float outer = 1.0 - smoothstep(0.6, 1.6, abs(d - sr - mr) / w);
  float inner = 1.0 - smoothstep(0.6, 1.6, abs(d - abs(mr - sr)) / w);
  color = mix(color, vec3(0.55, 0.68, 1.0), outer * day * 0.55);
  color = mix(color, vec3(1.0, 0.42, 0.16), inner * day * 0.9);
  float air = pow(1.0 - max(dot(up, V), 0.0), 3.5);
  color = mix(color, vec3(0.3, 0.56, 1.0) * day * mix(0.15, 1.0, 1.0 - cov), air * 0.75);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`;

/** Mặt Trăng: pha theo Mặt Trời, và bóng Trái Đất tính theo vị trí thật (bán kính Trái Đất) */
export const lunaFrag = /* glsl */ `
${LOG_FRAG_PARS}
varying vec3 vDir;
varying vec3 vWorld;
uniform sampler2D uMap;
uniform vec3 uTrue;
uniform float uMoonR;
uniform vec3 uFace;
uniform float uUmbra;
uniform float uPenumbra;
uniform float uDeep;
void main() {
  #include <logdepthbuf_fragment>
  vec3 N = normalize(vDir);
  // Mặt quen thuộc luôn hướng về Trái Đất
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), uFace));
  vec3 top = cross(uFace, right);
  vec3 o = vec3(dot(N, right), dot(N, top), dot(N, uFace));
  vec2 uv = vec2(atan(o.x, o.z) / 6.2831853 + 0.5, asin(clamp(o.y, -1.0, 1.0)) / 3.14159265 + 0.5);
  vec3 rock = texture2D(uMap, uv).rgb * 1.5;
  float day = smoothstep(-0.02, 0.18, N.x);
  vec3 light = vec3(1.0, 0.98, 0.94) * (0.25 + 0.75 * max(N.x, 0.0)) * day;
  vec3 p = uTrue + N * uMoonR;
  if (p.x < 0.0) {
    float d = length(p.yz);
    float t = clamp((d - uUmbra) / (uPenumbra - uUmbra), 0.0, 1.0);
    float sun = max(smoothstep(0.0, 1.0, pow(t, 0.75)), 0.05);
    float in01 = clamp(d / uUmbra, 0.0, 1.0);
    vec3 red = mix(vec3(0.3, 0.045, 0.012), vec3(0.95, 0.3, 0.1), pow(in01, 1.8));
    red *= mix(0.16, 0.9, smoothstep(0.6, 1.1, uDeep));
    light = mix(red * day, light * sun, smoothstep(uUmbra * 0.94, uUmbra * 1.02, d));
  }
  gl_FragColor = vec4(rock * (light + vec3(0.012, 0.015, 0.022)), 1.0);
  #include <colorspace_fragment>
}
`;

/** Nón bóng: ống nối hai vòng tròn vuông góc với trục x, mép nhìn nghiêng thì đậm hơn */
export const coneVert = /* glsl */ `
${LOG_VERT_PARS}
attribute vec2 aRing;
uniform vec3 uFrom;
uniform vec3 uTo;
uniform vec2 uRadii;
varying float vT;
varying vec3 vN;
varying vec3 vWorld;
void main() {
  vT = aRing.y;
  vN = vec3(0.0, cos(aRing.x), sin(aRing.x));
  vec3 p = mix(uFrom, uTo, vT) + vN * mix(uRadii.x, uRadii.y, vT);
  vec4 w = modelMatrix * vec4(p, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
  #include <logdepthbuf_vertex>
}
`;
export const coneFrag = /* glsl */ `
${LOG_FRAG_PARS}
varying float vT;
varying vec3 vN;
varying vec3 vWorld;
uniform vec3 uColor;
uniform vec2 uAlpha;
uniform float uFade;
void main() {
  #include <logdepthbuf_fragment>
  float side = 1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vWorld)));
  float a = uAlpha.x + uAlpha.y * pow(side, 3.0);
  a *= 1.0 - uFade * smoothstep(0.55, 1.0, vT);
  gl_FragColor = vec4(uColor, a);
  #include <colorspace_fragment>
}
`;

/** Mặt phẳng quỹ đạo Trái Đất: vài vòng tròn mờ quanh Trái Đất, mất dần ra mép */
export const planeFrag = /* glsl */ `
${LOG_FRAG_PARS}
varying vec3 vDir;
varying vec3 vWorld;
uniform float uOpacity;
void main() {
  #include <logdepthbuf_fragment>
  float r = length(vDir.xy);
  float w = fwidth(r * 6.0);
  float ring = 1.0 - smoothstep(0.0, 1.5 * w, abs(fract(r * 6.0 - 0.5) - 0.5));
  float a = (0.05 + 0.13 * ring) * (1.0 - smoothstep(0.7, 1.0, r));
  gl_FragColor = vec4(vec3(0.45, 0.6, 1.0), a * uOpacity);
  #include <colorspace_fragment>
}
`;

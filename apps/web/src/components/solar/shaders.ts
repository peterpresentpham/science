import { NOISE } from '../space/noise';

/**
 * Shader của trang Hệ Mặt Trời. Mọi phép tính ánh sáng làm trong hệ toạ độ camera (view space): cảnh luôn được
 * thu phóng sao cho camera cách điểm nhìn 10 đơn vị, nên số thực 32 bit đủ chính xác ở cả tỉ lệ thật.
 */

const LOG_VERT_PARS = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_vertex>
`;
const LOG_FRAG_PARS = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_fragment>
`;

export const bodyVert = /* glsl */ `
${LOG_VERT_PARS}
varying vec2 vUv;
varying vec3 vN;
varying vec3 vP;
varying vec3 vObj;
void main() {
  vUv = uv;
  vObj = position;
  vN = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vP = mv.xyz;
  gl_Position = projectionMatrix * mv;
  #include <logdepthbuf_vertex>
}
`;

/** Bề mặt hành tinh và vệ tinh. EARTH: ánh đèn đêm, mây, biển phản chiếu. RING: bóng vành in lên mặt. */
export const planetFrag = /* glsl */ `
${LOG_FRAG_PARS}
uniform sampler2D uMap;
uniform vec3 uSun;
uniform vec3 uPole;
uniform vec3 uAir;
uniform float uAirPower;
uniform float uBump;
uniform vec2 uTexel;
uniform float uWrap;
uniform float uTime;
uniform float uDetail;
uniform vec4 uOcc[4];
uniform float uSunAngle;
#ifdef EARTH
uniform sampler2D uNight;
uniform sampler2D uClouds;
uniform float uCloudShift;
#endif
#ifdef RING
uniform sampler2D uRing;
uniform vec3 uCenter;
uniform float uRadius;
uniform vec2 uRingRange;
#endif
varying vec2 vUv;
varying vec3 vN;
varying vec3 vP;
varying vec3 vObj;
${NOISE}
float lum(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
void main() {
  #include <logdepthbuf_fragment>
  vec3 N = normalize(vN);
  vec3 V = normalize(-vP);
  vec3 L = normalize(uSun - vP);
  vec2 uvMap = vUv;
  #ifdef GAS
  // Mây trôi: bản đồ bị kéo lệch nhẹ theo dòng xoáy, chủ yếu dọc theo vĩ tuyến
  vec3 wind = vObj * vec3(9.0, 26.0, 9.0) + vec3(uTime * 0.015, 0.0, 0.0);
  float swirl = fbm(wind) - 0.5;
  uvMap += vec2(swirl, fbm(wind.zxy + 7.0) - 0.5) * vec2(0.006, 0.0022);
  #endif
  vec3 albedo = texture2D(uMap, uvMap).rgb;
  float ndlFlat = dot(N, L);

  // Độ gồ ghề suy từ độ sáng của bản đồ: đủ để hố và núi đổ bóng ở đường sáng tối
  if (uBump > 0.0) {
    vec3 T = normalize(cross(uPole, N) + vec3(1e-5));
    vec3 B = cross(N, T);
    float hx = lum(texture2D(uMap, vUv + vec2(uTexel.x, 0.0)).rgb) - lum(texture2D(uMap, vUv - vec2(uTexel.x, 0.0)).rgb);
    float hy = lum(texture2D(uMap, vUv + vec2(0.0, uTexel.y)).rgb) - lum(texture2D(uMap, vUv - vec2(0.0, uTexel.y)).rgb);
    float polar = smoothstep(0.0, 0.25, 1.0 - abs(vObj.y));
    N = normalize(N - uBump * polar * (T * hx + B * hy));
  }

  #ifdef GAS
  if (uDetail > 0.0) {
    float fine = fbm(vec3(vObj.x * 60.0, vObj.y * 190.0, vObj.z * 60.0) + swirl * 9.0);
    albedo *= 1.0 + (fine - 0.47) * 0.34 * uDetail;
  }
  #else
  if (uDetail > 0.0) {
    // Địa hình nhỏ hơn độ nét của bản đồ: nhiễu nhiều tầng, đổ bóng bằng đạo hàm theo màn hình
    float land = 1.0;
    #ifdef EARTH
    land = 0.55 * (1.0 - smoothstep(0.02, 0.12, albedo.b - albedo.r));
    #endif
    float rough = fbm(vObj * 90.0) * 0.62 + fbm(vObj * 420.0) * 0.38;
    albedo *= 1.0 + (rough - 0.47) * 0.5 * uDetail * land;
    vec3 sx = dFdx(vP);
    vec3 sy = dFdy(vP);
    vec3 r1 = cross(sy, N);
    vec3 r2 = cross(N, sx);
    float det = dot(sx, r1);
    float size = length(vP) * 0.012;
    vec3 grad = sign(det) * (dFdx(rough) * r1 + dFdy(rough) * r2) * size;
    N = normalize(abs(det) * N - grad * uDetail * land);
  }
  #endif

  float ndl = dot(N, L);
  float day = max((ndl + uWrap) / (1.0 + uWrap), 0.0);
  // Mép tối dần của khí quyển dày
  float light = pow(day, 0.85) * smoothstep(-0.02 - uWrap, 0.06, ndlFlat);

  // Nhật thực: vệ tinh hoặc hành tinh nằm giữa điểm này và Mặt Trời
  for (int i = 0; i < 4; i++) {
    float size = uOcc[i].w;
    if (size <= 0.0) continue;
    vec3 to = uOcc[i].xyz - vP;
    float along = dot(to, L);
    if (along <= 0.0) continue;
    float blur = along * uSunAngle;
    light *= mix(0.03, 1.0, smoothstep(size - blur, size + blur, length(to - L * along)));
  }

  #ifdef RING
  // Tia từ điểm này tới Mặt Trời cắt mặt phẳng vành ở đâu thì lấy độ đục ở đó
  float t = dot(uCenter - vP, uPole) / dot(L, uPole);
  if (t > 0.0) {
    float r = length(vP + L * t - uCenter) / uRadius;
    float u = (r - uRingRange.x) / (uRingRange.y - uRingRange.x);
    if (u > 0.0 && u < 1.0) light *= 1.0 - 0.82 * texture2D(uRing, vec2(u, 0.5)).a;
  }
  #endif

  vec3 color;
  #ifdef EARTH
  float ocean = smoothstep(0.02, 0.12, albedo.b - albedo.r) * (1.0 - smoothstep(0.35, 0.6, albedo.r));
  albedo = mix(albedo * 1.25, vec3(0.004, 0.02, 0.062) + albedo * 0.16, ocean);
  vec2 cuv = vec2(vUv.x + uCloudShift, vUv.y);
  float cloud = smoothstep(0.03, 0.62, texture2D(uClouds, cuv).r);
  // Bóng mây lệch theo hướng nắng
  vec3 east = normalize(cross(uPole, N) + vec3(1e-5));
  vec2 off = vec2(dot(L, east), dot(L, cross(N, east))) * 0.0035;
  float shade = smoothstep(0.03, 0.62, texture2D(uClouds, cuv + off).r);
  albedo *= 1.0 - 0.55 * shade * (1.0 - cloud);
  vec3 H = normalize(L + V);
  float gloss = pow(max(dot(N, H), 0.0), 90.0) * 0.55 + pow(max(dot(N, H), 0.0), 14.0) * 0.1;
  color = albedo * light * 1.25;
  color += vec3(1.0, 0.86, 0.66) * gloss * ocean * (1.0 - cloud) * light;
  // Mây ửng cam ở vùng bình minh, hoàng hôn
  vec3 warm = mix(vec3(1.0, 0.52, 0.28), vec3(1.0), smoothstep(0.0, 0.3, ndlFlat));
  color = mix(color, warm * (light * 1.1 + 0.004), cloud * 0.94);
  vec3 lamps = max(texture2D(uNight, vUv).rgb - vec3(0.012, 0.014, 0.03), 0.0);
  color += lamps * vec3(1.0, 0.76, 0.44) * 3.4 * (1.0 - smoothstep(-0.18, 0.06, ndlFlat)) * (1.0 - cloud * 0.75);
  #else
  color = albedo * light * 1.22;
  #endif
  color += albedo * 0.012;

  // Lớp khí quyển mỏng nhìn xiên ở rìa đĩa
  float rim = pow(1.0 - max(dot(normalize(vN), V), 0.0), 4.2);
  float sunny = smoothstep(-0.25, 0.5, ndlFlat);
  color = mix(color, uAir * sunny * 1.15, clamp(rim * uAirPower, 0.0, 0.92));

  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`;

/** Quầng khí quyển ngoài rìa: mặt trong của một quả cầu lớn hơn, sáng theo độ gần của tia nhìn với bề mặt */
export const airFrag = /* glsl */ `
${LOG_FRAG_PARS}
uniform vec3 uSun;
uniform vec3 uCenter;
uniform float uRadius;
uniform float uHeight;
uniform vec3 uPole;
uniform float uStretch;
uniform vec3 uAir;
uniform float uAirPower;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vP;
varying vec3 vObj;
void main() {
  #include <logdepthbuf_fragment>
  // Kéo giãn theo trục để thiên thể dẹt thành hình cầu, rồi mới đo khoảng cách tới bề mặt
  vec3 D = normalize(vP + uPole * dot(vP, uPole) * uStretch);
  vec3 C = uCenter + uPole * dot(uCenter, uPole) * uStretch;
  vec3 nearest = D * dot(C, D) - C;
  float h = (length(nearest) / uRadius - 1.0) / uHeight;
  float glow = pow(clamp(1.0 - h, 0.0, 1.0), 3.0) * smoothstep(-0.25, 0.0, h);
  float ndl = dot(normalize(nearest), normalize(uSun - uCenter));
  float sunny = smoothstep(-0.35, 0.45, ndl);
  vec3 c = mix(uAir * vec3(1.5, 0.75, 0.5), uAir, smoothstep(-0.2, 0.35, ndl));
  gl_FragColor = vec4(c * glow * sunny * uAirPower, 1.0);
  #include <colorspace_fragment>
}
`;

export const ringFrag = /* glsl */ `
${LOG_FRAG_PARS}
uniform sampler2D uRing;
uniform vec3 uSun;
uniform vec3 uPole;
uniform vec3 uCenter;
uniform float uRadius;
uniform vec2 uRingRange;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vP;
varying vec3 vObj;
void main() {
  #include <logdepthbuf_fragment>
  float r = length(vObj.xy);
  float u = (r - uRingRange.x) / (uRingRange.y - uRingRange.x);
  vec4 tex = texture2D(uRing, vec2(clamp(u, 0.0, 1.0), 0.5));
  vec3 L = normalize(uSun - vP);
  vec3 V = normalize(-vP);
  float sl = dot(uPole, L);
  float sv = dot(uPole, V);
  // Mặt được chiếu sáng thì sáng; mặt khuất chỉ thấy ánh sáng lọt qua phần thưa
  float lit = sl * sv > 0.0 ? 1.0 : 0.18 + 0.5 * (1.0 - tex.a);
  lit *= 0.55 + 0.45 * smoothstep(0.0, 0.25, abs(sl));
  float back = pow(max(dot(-L, V), 0.0), 6.0);
  // Bóng của Sao Thổ in lên vành
  vec3 q = vP - uCenter;
  float along = dot(q, L);
  float miss = length(q - L * along) / uRadius;
  float shadow = along < 0.0 ? smoothstep(0.955, 1.0, miss) : 1.0;
  vec3 color = tex.rgb * (lit * 2.1 + back * 0.6 * (1.0 - tex.a)) * mix(0.015, 1.0, shadow);
  gl_FragColor = vec4(color, tex.a * 0.96);
  #include <colorspace_fragment>
}
`;

export const sunFrag = /* glsl */ `
${LOG_FRAG_PARS}
uniform sampler2D uMap;
uniform float uTime;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vP;
varying vec3 vObj;
${NOISE}
void main() {
  #include <logdepthbuf_fragment>
  vec3 V = normalize(-vP);
  float mu = max(dot(normalize(vN), V), 0.0);
  // Hai lớp nhiễu trôi ngược nhau làm bề mặt "sôi"
  float flow = fbm(vObj * 5.0 + vec3(0.0, uTime * 0.05, uTime * 0.03));
  float cells = fbm(vObj * 22.0 + flow * 2.6 - vec3(uTime * 0.09, 0.0, 0.0));
  vec2 uv = vUv + (vec2(flow, cells) - 0.5) * 0.012;
  float heat = dot(texture2D(uMap, uv).rgb, vec3(0.35, 0.5, 0.15));
  heat = heat * 0.75 + cells * 0.55 + (flow - 0.5) * 0.35;
  vec3 color = mix(vec3(0.38, 0.03, 0.0), vec3(0.88, 0.2, 0.012), smoothstep(0.2, 0.62, heat));
  color = mix(color, vec3(1.0, 0.5, 0.09), smoothstep(0.58, 0.95, heat));
  color = mix(color, vec3(1.0, 0.85, 0.5), smoothstep(0.92, 1.3, heat));
  // Tối dần ở mép đĩa (hiệu ứng thật của quang quyển), rồi viền sắc quyển
  color *= 0.45 + 0.8 * pow(mu, 0.6);
  color += vec3(1.0, 0.36, 0.08) * pow(1.0 - mu, 4.0) * 0.9;
  gl_FragColor = vec4(color * 1.1, 1.0);
  #include <colorspace_fragment>
}
`;

/** Tấm phẳng luôn quay về camera */
export const glowVert = /* glsl */ `
${LOG_VERT_PARS}
uniform vec3 uCenter;
uniform float uSize;
varying vec2 vQ;
void main() {
  vQ = position.xy;
  vec4 mv = vec4(uCenter + vec3(position.xy * uSize, 0.0), 1.0);
  gl_Position = projectionMatrix * mv;
  #include <logdepthbuf_vertex>
}
`;

export const glowFrag = /* glsl */ `
${LOG_FRAG_PARS}
uniform float uTime;
/** Bán kính Mặt Trời tính theo nửa cạnh tấm phẳng */
uniform float uDisc;
varying vec2 vQ;
${NOISE}
void main() {
  #include <logdepthbuf_fragment>
  float r = length(vQ);
  if (r > 1.0) discard;
  float edge = 1.0 - smoothstep(0.55, 1.0, r);
  float d = max(r - uDisc, 0.0) / (1.0 - uDisc);
  vec2 dir = vQ / max(r, 1e-4);
  float rays = fbm(vec3(dir * 3.2, uTime * 0.05)) * 0.6 + fbm(vec3(dir * 9.0, 4.0 - uTime * 0.08)) * 0.4;
  float corona = exp(-d * 13.0) * (0.12 + 0.75 * rays * rays * 2.0);
  float halo = exp(-d * 5.0) * 0.045;
  float core = exp(-pow(r / max(uDisc, 0.03), 2.0) * 1.2) * 0.9;
  vec3 color = vec3(1.0, 0.42, 0.1) * corona + vec3(1.0, 0.5, 0.2) * halo + vec3(1.0, 0.9, 0.7) * core;
  gl_FragColor = vec4(color * edge, 1.0);
  #include <colorspace_fragment>
}
`;

/**
 * Đường quỹ đạo dạng dải mảnh, dày cố định theo điểm ảnh. Đỉnh được tính theo độ lệch dị thường tâm sai so với
 * hành tinh (aDelta), nên đường luôn đi đúng qua tâm hành tinh kể cả khi phóng to hàng triệu lần.
 */
export const orbitVert = /* glsl */ `
${LOG_VERT_PARS}
attribute float aDelta;
attribute float aSide;
uniform vec3 uCenter;
uniform vec3 uPv;
uniform vec3 uQv;
uniform float uE;
uniform vec2 uPixel;
uniform float uWidth;
varying float vAge;
varying float vSide;
void main() {
  float m = uE + aDelta * 0.5;
  float s = 2.0 * sin(aDelta * 0.5);
  vec3 rel = s * (uQv * cos(m) - uPv * sin(m));
  vec3 tangent = uQv * cos(uE + aDelta) - uPv * sin(uE + aDelta);
  vec4 c = projectionMatrix * vec4(uCenter + rel, 1.0);
  vec4 dc = projectionMatrix * vec4(normalize(tangent), 0.0);
  vec2 dir = (dc.xy * c.w - c.xy * dc.w) / uPixel;
  dir = length(dir) > 1e-9 ? normalize(dir) : vec2(1.0, 0.0);
  c.xy += vec2(-dir.y, dir.x) * aSide * uWidth * uPixel * c.w;
  vAge = aDelta <= 0.0 ? -aDelta : 6.2831853 - aDelta;
  vSide = aSide;
  gl_Position = c;
  #include <logdepthbuf_vertex>
}
`;

export const orbitFrag = /* glsl */ `
${LOG_FRAG_PARS}
uniform vec3 uColor;
uniform float uOpacity;
varying float vAge;
varying float vSide;
void main() {
  #include <logdepthbuf_fragment>
  // Sáng ngay sau hành tinh rồi mờ dần như đuôi sao chổi
  float a = 0.2 + 0.8 * exp(-vAge * 0.85);
  a *= 1.0 - smoothstep(0.45, 1.0, abs(vSide));
  gl_FragColor = vec4(uColor, a * uOpacity);
  #include <colorspace_fragment>
}
`;

/** Tiểu hành tinh và vành đai Kuiper: mỗi hạt tự đi theo quỹ đạo Kepler gần tròn của nó */
export const beltVert = /* glsl */ `
${LOG_VERT_PARS}
attribute vec4 aOrbit;
attribute vec2 aPlane;
uniform vec3 uSun;
uniform float uDays;
uniform float uUnit;
uniform float uSquash;
uniform float uPx;
varying float vA;
void main() {
  float a = aOrbit.x;
  float n = 6.2831853 / (365.25 * pow(a, 1.5));
  float M = aOrbit.z + n * uDays;
  float th = M + 2.0 * aOrbit.y * sin(M);
  float r = a * (1.0 - aOrbit.y * cos(M));
  float scale = uUnit * pow(a, uSquash);
  float z = sin(th - aPlane.y) * aPlane.x;
  vec3 p = r * vec3(cos(th), z, -sin(th)) * scale;
  vec4 mv = vec4(uSun + mat3(viewMatrix) * p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * (0.7 + aOrbit.w * 0.9);
  vA = 0.25 + 0.75 * aOrbit.w;
  #include <logdepthbuf_vertex>
}
`;

export const beltFrag = /* glsl */ `
${LOG_FRAG_PARS}
uniform vec3 uColor;
uniform float uOpacity;
varying float vA;
void main() {
  #include <logdepthbuf_fragment>
  float r = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(uColor, (1.0 - smoothstep(0.3, 1.0, r)) * vA * uOpacity);
  #include <colorspace_fragment>
}
`;

/** Sao ở xa vô cùng: chỉ xoay theo camera, không dịch chuyển, không ghi độ sâu */
export const starVert = /* glsl */ `
attribute vec3 aColor;
attribute float aMag;
uniform float uPx;
varying vec3 vC;
varying float vB;
void main() {
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  gl_Position = vec4(p.xy, 0.0, p.w);
  // Cấp sáng giảm 5 bậc thì sáng gấp 100 lần; nén bớt để màn hình hiện được
  float b = pow(10.0, -0.4 * aMag * 0.62);
  gl_PointSize = uPx * clamp(1.9 + 5.0 * b, 1.9, 8.5);
  vB = clamp(0.3 + 3.2 * b, 0.0, 1.0);
  vC = aColor;
}
`;

export const starFrag = /* glsl */ `
varying vec3 vC;
varying float vB;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = exp(-r * r * 3.2) * (1.0 - smoothstep(0.8, 1.0, r));
  gl_FragColor = vec4(vC * vB * a, 1.0);
  #include <colorspace_fragment>
}
`;

export const skyVert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  gl_Position = vec4(p.xy, 0.0, p.w);
}
`;

/** Dải Ngân Hà minh hoạ: đúng vị trí trên trời (mặt phẳng và tâm thiên hà), còn mây bụi là nhiễu ngẫu nhiên */
export const skyFrag = /* glsl */ `
varying vec3 vDir;
uniform vec3 uGalPole;
uniform vec3 uGalCenter;
${NOISE}
void main() {
  vec3 d = normalize(vDir);
  float b = dot(d, uGalPole);
  float c = dot(d, uGalCenter);
  float bulge = exp(-pow(acos(clamp(c, -1.0, 1.0)) * 2.1, 2.0));
  float clouds = fbm(d * 5.0 + 3.0);
  float width = 0.11 + 0.09 * bulge + 0.07 * (clouds - 0.45);
  float band = exp(-pow(b / width, 2.0));
  float dust = smoothstep(0.42, 0.68, fbm(d * vec3(8.0) + 11.0)) * exp(-pow(b / 0.055, 2.0));
  float fine = fbm(d * 26.0);
  float glow = band * (0.32 + 0.4 * (0.5 + 0.5 * c) + 0.75 * bulge) * (0.45 + 0.9 * clouds) * (0.75 + 0.5 * fine);
  glow *= 1.0 - 0.78 * dust;
  vec3 color = mix(vec3(0.052, 0.062, 0.105), vec3(0.17, 0.12, 0.085), bulge * band) * glow;
  color += vec3(0.0011, 0.0014, 0.0034);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
  // Rắc nhiễu dưới một bậc màu để nền tối không bị sọc
  gl_FragColor.rgb += (hash31(vec3(gl_FragCoord.xy, 1.0)) - 0.5) / 255.0;
}
`;

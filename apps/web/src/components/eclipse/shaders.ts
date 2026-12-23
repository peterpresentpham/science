import { NOISE } from '../space/noise';

const HEAD = /* glsl */ `
varying vec2 vNdc;
uniform vec2 uHalf;
uniform float uPixel;
${NOISE}
`;
const TAIL = /* glsl */ `
  #include <colorspace_fragment>
  gl_FragColor.rgb += (hash31(vec3(gl_FragCoord.xy, 1.0)) - 0.5) / 255.0;
`;

/**
 * Mặt Trời nhìn từ mặt đất, đơn vị là bán kính Mặt Trời. Lúc còn một phần: như nhìn qua kính lọc. Lúc toàn phần:
 * mắt trần, thấy nhật hoa, tai lửa; ngay trước và sau đó là "nhẫn kim cương".
 */
export const skyFrag = /* glsl */ `
${HEAD}
uniform vec2 uMoonAt;
uniform float uMoonR;
uniform float uCovered;
uniform float uAlt;
void main() {
  vec2 p = vNdc * uHalf;
  float r = length(p);
  vec2 dir = p / max(r, 1e-4);
  float bare = smoothstep(0.988, 0.9995, uCovered);
  float inSun = 1.0 - smoothstep(1.0 - uPixel, 1.0 + uPixel, r);
  float md = length(p - uMoonAt);
  float inMoon = 1.0 - smoothstep(uMoonR - uPixel, uMoonR + uPixel, md);
  float mu = sqrt(max(1.0 - r * r, 0.0));

  // Qua kính lọc
  float grain = 0.94 + 0.12 * fbm(vec3(p * 22.0, 1.0));
  vec3 disc = mix(vec3(0.72, 0.2, 0.02), vec3(1.0, 0.62, 0.16), pow(mu, 0.55)) * grain;
  vec3 filtered = disc * inSun * (1.0 - inMoon) + vec3(1.0, 0.42, 0.08) * 0.05 * exp(-max(r - 1.0, 0.0) * 3.0) * (1.0 - uCovered) * (1.0 - inMoon);

  // Nhật hoa: tia dài ở vùng xích đạo Mặt Trời, tia mảnh ở hai cực
  // Tia uốn nhẹ theo khoảng cách cho khỏi thẳng tắp
  float bend = (fbm(vec3(p * 0.9, 7.0)) - 0.5) * 0.5 * (r - 1.0);
  vec2 ray = mat2(cos(bend), -sin(bend), sin(bend), cos(bend)) * dir;
  vec3 q = vec3(dir * 2.3, r * 0.22);
  float wide = fbm(q + 3.7);
  float fine = fbm(vec3(ray * 9.0, r * 0.6));
  float thread = fbm(vec3(ray * 30.0, r * 0.5 + 9.0));
  float reach = mix(0.75, 1.7, smoothstep(0.32, 0.7, wide)) * mix(0.8, 1.2, abs(dir.x));
  float x = max(r, 1.0);
  float corona = 0.95 * pow(x, -7.5) + 0.3 * pow(x, -4.6 / reach) * (0.35 + 0.95 * fine) * (0.55 + 0.9 * thread);
  corona *= 1.0 - smoothstep(3.2, 6.2, r);
  vec3 naked = mix(vec3(0.86, 0.91, 1.0), vec3(1.0, 0.97, 0.92), exp(-(x - 1.0) * 3.0)) * corona;
  // Sắc quyển và tai lửa: viền hồng sát mép
  float flare = smoothstep(0.56, 0.74, fbm(vec3(dir * 4.2, 5.0))) * 0.07 + 0.006;
  float pink = (1.0 - smoothstep(flare * 0.5, flare, max(r - 1.0, 0.0))) * (0.55 + 0.7 * fbm(vec3(p * 24.0, 2.0)));
  naked = mix(naked, vec3(1.0, 0.2, 0.32) * 1.25, clamp(pink, 0.0, 1.0));
  vec3 sky = mix(vec3(0.002, 0.004, 0.012), vec3(0.007, 0.011, 0.028), smoothstep(uHalf.y, -uHalf.y, p.y));
  // Chân trời ửng cam khắp bốn phía trong lúc toàn phần
  sky += vec3(0.2, 0.08, 0.025) * exp(-(p.y + uHalf.y) * 1.7) * smoothstep(60.0, 5.0, uAlt);
  naked = naked * (1.0 - inMoon) + sky * (1.0 - 0.6 * inMoon);
  naked += disc * 3.0 * inSun * (1.0 - inMoon);
  // Nhẫn kim cương: mẩu Mặt Trời cuối cùng còn ló ra ở phía đối diện với tâm Mặt Trăng
  float left = 1.0 - uCovered;
  vec2 gem = -uMoonAt / max(length(uMoonAt), 1e-4);
  float g = length(p - gem);
  float power = smoothstep(0.0, 0.0005, left);
  naked += vec3(1.0, 0.97, 0.9) * power * (0.09 / (g * g + 0.006) + 0.3 / (g + 0.12)) * (0.5 + 60.0 * left);

  vec3 color = mix(filtered, naked, bare);
  color = color / (1.0 + 0.35 * color);
  gl_FragColor = vec4(color * 1.2, 1.0);
${TAIL}
}
`;

/** Mặt Trăng trong bóng Trái Đất. Đơn vị rad, gốc là tâm bóng. */
export const moonFrag = /* glsl */ `
${HEAD}
uniform sampler2D uMap;
uniform vec2 uCenter;
uniform vec2 uMoonAt;
uniform float uMoonR;
uniform float uUmbra;
uniform float uPenumbra;
uniform float uDeep;
void main() {
  vec2 a = uCenter + vNdc * uHalf;
  float d = length(a);
  vec2 q = (a - uMoonAt) / uMoonR;
  float r = length(q);
  float px = uPixel / uMoonR;
  float inMoon = 1.0 - smoothstep(1.0 - px, 1.0 + px, r);

  // Nền: sao mờ hiện dần khi trăng tối
  vec2 g = a / uMoonR * 5.0;
  float star = step(0.985, hash31(vec3(floor(g), 4.0)));
  vec2 sp = fract(g) - 0.5;
  vec3 color = vec3(0.0008, 0.0012, 0.0035) + vec3(0.8, 0.88, 1.0) * star * exp(-dot(sp, sp) * 260.0) * (0.08 + 0.7 * uDeep);

  if (r < 1.0 + px) {
    vec3 n = vec3(q, sqrt(max(1.0 - r * r, 0.0)));
    vec2 uv = vec2(atan(n.x, n.z) / 6.2831853 + 0.5, asin(clamp(n.y, -1.0, 1.0)) / 3.14159265 + 0.5);
    vec3 rock = texture2D(uMap, uv).rgb * 1.55;
    // Ngoài bóng: sáng đầy; trong vùng nửa tối: Mặt Trời bị Trái Đất che dần
    float t = clamp((d - uUmbra) / (uPenumbra - uUmbra), 0.0, 1.0);
    float sun = smoothstep(0.0, 1.0, pow(t, 0.75));
    float soft = smoothstep(uUmbra * 0.94, uUmbra * 1.02, d);
    // Trong vùng tối: ánh sáng đỏ bẻ cong qua khí quyển, sáng hơn ở rìa; mép ngoài cùng hơi xanh vì ozone
    float in01 = clamp(d / uUmbra, 0.0, 1.0);
    vec3 red = mix(vec3(0.3, 0.045, 0.012), vec3(0.95, 0.3, 0.1), pow(in01, 1.8));
    red = mix(red, vec3(0.62, 0.62, 0.72), smoothstep(0.9, 1.0, in01) * 0.55);
    // Mắt quen dần với bóng tối khi trăng vào sâu
    float adapt = mix(0.13, 0.85, smoothstep(0.6, 1.1, uDeep));
    vec3 lit = mix(red * adapt, vec3(1.0, 0.98, 0.94) * max(sun, 0.05), soft);
    color = mix(color, rock * lit * (0.82 + 0.18 * n.z), inMoon);
  }
  gl_FragColor = vec4(color, 1.0);
${TAIL}
}
`;

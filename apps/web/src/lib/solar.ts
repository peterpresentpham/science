import {
  AU_KM,
  lightMinutes,
  ORBITER_IDS,
  SOLAR_BODIES,
  SOLAR_BODY_IDS,
  type SolarBodyId,
  solarDistance,
} from '@science/astro';

import { BASE_PATH } from './elements';
import { formatNumber } from './format';

export type { SatelliteId, SolarBodyId, SolarPlanetId } from '@science/astro';
export { ORBITER_IDS, SATELLITE_IDS, SOLAR_BODIES, SOLAR_BODY_IDS } from '@science/astro';

/** Màu nhận diện của từng thiên thể: chấm trên nhãn và đường quỹ đạo (luôn kèm tên) */
export const SOLAR_COLOR: Record<SolarBodyId, string> = {
  sun: '#ffb347',
  mercury: '#b8aea2',
  venus: '#ecc985',
  earth: '#5aa9ff',
  mars: '#ee7650',
  jupiter: '#e0ab7c',
  saturn: '#e8cf98',
  uranus: '#96e2e4',
  neptune: '#6f9dff',
  moon: '#c9ccd3',
  io: '#ecd56a',
  europa: '#e6d9c4',
  ganymede: '#b9aa98',
  callisto: '#9c8a78',
  titan: '#eba557',
  enceladus: '#e4f1f7',
  iapetus: '#c2ac90',
  pluto: '#d9b48f',
  charon: '#a79c94',
};

export const textureUrl = (name: string) => `${BASE_PATH}/data/textures/${name}`;

export const isSolarBody = (v: string | null): v is SolarBodyId =>
  v !== null && (SOLAR_BODY_IDS as readonly string[]).includes(v);

/** Hành tinh và Sao Diêm Vương kèm vệ tinh của nó, để liệt kê theo thứ tự từ Mặt Trời ra */
export const SOLAR_TREE = ORBITER_IDS.map((id) => ({
  id,
  moons: SOLAR_BODY_IDS.filter((m) => SOLAR_BODIES[m].parent === id),
}));

/** Tốc độ thời gian (ngày mỗi giây) */
export const SPEEDS = [
  { key: 'real', days: 1 / 86_400 },
  { key: 'hour', days: 1 / 24 },
  { key: 'day', days: 1 },
  { key: 'week', days: 7 },
  { key: 'month', days: 30 },
  { key: 'year', days: 365.25 },
] as const;
export type SpeedKey = (typeof SPEEDS)[number]['key'];

/** Một đại lượng kèm khoá đơn vị trong `astronomy.solar.unit` */
export interface Fact {
  key: 'diameter' | 'fromSun' | 'light' | 'fromParent' | 'orbit' | 'spin' | 'tilt' | 'gravity';
  value: string;
  unit: 'km' | 'millionKm' | 'au' | 'minutes' | 'hours' | 'days' | 'years' | 'deg' | 'ms2';
  /** Quay ngược chiều với đa số hành tinh */
  retrograde?: boolean;
}

export function solarFacts(id: SolarBodyId, jd: number, locale: string): Fact[] {
  const b = SOLAR_BODIES[id];
  const n = (v: number, d: number) => formatNumber(v, locale, d);
  const facts: Fact[] = [{ key: 'diameter', value: n(2 * b.radiusKm, 0), unit: 'km' }];
  if (id !== 'sun') {
    const au = solarDistance(id, jd);
    if (b.parent === 'sun') {
      facts.push({ key: 'fromSun', value: n((au * AU_KM) / 1e6, 1), unit: 'millionKm' });
    } else {
      facts.push({ key: 'fromParent', value: n(b.distanceKm!, 0), unit: 'km' });
    }
    const min = lightMinutes(au);
    facts.push(
      min < 90
        ? { key: 'light', value: n(min, 1), unit: 'minutes' }
        : { key: 'light', value: n(min / 60, 1), unit: 'hours' }
    );
    const days = b.orbitDays!;
    facts.push(
      days < 700
        ? { key: 'orbit', value: n(days, 1), unit: 'days' }
        : { key: 'orbit', value: n(days / 365.25, 1), unit: 'years' }
    );
  }
  const h = Math.abs(b.rotationHours);
  facts.push({
    key: 'spin',
    ...(h < 72
      ? { value: n(h, 1), unit: 'hours' as const }
      : { value: n(h / 24, 1), unit: 'days' as const }),
    retrograde: b.rotationHours < 0,
  });
  facts.push({ key: 'tilt', value: n(b.tiltDeg, 1), unit: 'deg' });
  facts.push({ key: 'gravity', value: n(b.gravity, 1), unit: 'ms2' });
  return facts;
}

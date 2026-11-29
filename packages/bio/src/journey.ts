/**
 * "Hành trình một vết xước": các mốc của đáp ứng miễn dịch khi vi khuẩn lọt qua da, và các đường
 * cong mức hoạt động theo thời gian.
 *
 * Đây là mô hình MINH HOẠ ĐỊNH TÍNH: hình dạng và thứ tự các đường cong theo mô tả kinh điển (OpenStax
 * Anatomy & Physiology 2e, chương 21; Janeway's Immunobiology), không phải số đo. Mức 0–1 chỉ có nghĩa
 * "ít/nhiều so với đỉnh của chính nó"; không so được giữa hai đường.
 *
 * Kịch bản: vết xước bị nhiễm khuẩn và vi khuẩn trụ được vài ngày. Với vết xước nhỏ thông thường,
 * miễn dịch bẩm sinh thường đã dọn sạch trước khi miễn dịch thu được kịp vào cuộc.
 */

export type StageId =
  | 'breach'
  | 'alarm'
  | 'neutrophils'
  | 'macrophages'
  | 'messengers'
  | 'matching'
  | 'antibodies'
  | 'memory';

export interface JourneyStage {
  id: StageId;
  /** Thời điểm tiêu biểu kể từ lúc bị xước (giờ) */
  hours: number;
  /** Tế bào xuất hiện chính ở mốc này (slug trong IMMUNE_CELLS) */
  cells: readonly string[];
}

export const JOURNEY_STAGES: readonly JourneyStage[] = [
  { id: 'breach', hours: 0.02, cells: [] },
  { id: 'alarm', hours: 0.3, cells: ['mast-cell'] },
  { id: 'neutrophils', hours: 4, cells: ['neutrophil'] },
  { id: 'macrophages', hours: 24, cells: ['monocyte', 'macrophage'] },
  { id: 'messengers', hours: 48, cells: ['dendritic-cell'] },
  { id: 'matching', hours: 120, cells: ['helper-t', 'b-cell'] },
  { id: 'antibodies', hours: 288, cells: ['plasma-cell'] },
  { id: 'memory', hours: 1440, cells: ['memory-cell'] },
];

export const LAST_STAGE = JOURNEY_STAGES.length - 1;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoothstep = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};

/** Tăng mượt từ 0 (tại `from` giờ) lên 1 (tại `to` giờ), theo thang log thời gian */
export function ramp(hours: number, from: number, to: number): number {
  if (hours <= from) return 0;
  if (hours >= to) return 1;
  return smoothstep(Math.log(hours / from) / Math.log(to / from));
}

export interface ResponseLevels {
  /** Lượng vi khuẩn trong vết thương */
  bacteria: number;
  /** Viêm: sưng, đỏ, nóng (histamin, mạch máu giãn) */
  inflammation: number;
  neutrophils: number;
  macrophages: number;
  /** Tế bào tua đi được bao xa trên đường tới hạch (0 = ở vết thương, 1 = tới nơi) */
  messenger: number;
  /** Tế bào T và B khớp được kích hoạt và nhân dòng */
  lymphocytes: number;
  antibodies: number;
  memory: number;
}

/** Mức hoạt động (0–1) của từng thành phần ở thời điểm `hours` sau khi bị xước. */
export function responseAt(hours: number): ResponseLevels {
  const t = Math.max(hours, 0.001);
  return {
    bacteria: (0.2 + 0.8 * ramp(t, 0.01, 16)) * (1 - ramp(t, 16, 240)),
    inflammation: ramp(t, 0.02, 0.5) * (1 - 0.85 * ramp(t, 72, 336)),
    neutrophils: ramp(t, 0.5, 6) * (1 - ramp(t, 36, 168)),
    macrophages: ramp(t, 6, 48) * (1 - 0.7 * ramp(t, 168, 720)),
    messenger: ramp(t, 12, 60),
    lymphocytes: ramp(t, 60, 140) * (1 - 0.8 * ramp(t, 240, 720)),
    antibodies: ramp(t, 96, 300) * (1 - 0.75 * ramp(t, 500, 2000)),
    memory: ramp(t, 168, 500),
  };
}

/**
 * Vị trí trên thanh thời gian (0 … LAST_STAGE, số thực) → giờ. Mỗi mốc cách đều nhau trên thanh;
 * giữa hai mốc nội suy theo log thời gian, vì các mốc trải từ vài phút tới vài tháng.
 */
export function hoursAt(position: number): number {
  const p = Math.min(LAST_STAGE, Math.max(0, position));
  const i = Math.min(Math.floor(p), LAST_STAGE - 1);
  const a = JOURNEY_STAGES[i]!.hours;
  const b = JOURNEY_STAGES[i + 1]!.hours;
  return a * Math.pow(b / a, p - i);
}

/** Ngược lại của `hoursAt` */
export function positionAt(hours: number): number {
  const first = JOURNEY_STAGES[0]!.hours;
  if (hours <= first) return 0;
  for (let i = 0; i < LAST_STAGE; i++) {
    const a = JOURNEY_STAGES[i]!.hours;
    const b = JOURNEY_STAGES[i + 1]!.hours;
    if (hours <= b) return i + Math.log(hours / a) / Math.log(b / a);
  }
  return LAST_STAGE;
}

/** Mốc gần nhất với vị trí trên thanh thời gian */
export const stageAt = (position: number): JourneyStage =>
  JOURNEY_STAGES[Math.min(LAST_STAGE, Math.max(0, Math.round(position)))]!;

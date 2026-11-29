/**
 * Đáp ứng lần 1 và lần 2: lượng kháng thể và mầm bệnh theo ngày sau mỗi lần gặp cùng một mầm bệnh.
 *
 * MINH HOẠ ĐỊNH TÍNH, không phải số đo. Các nét đúng theo giáo trình (OpenStax A&P 2e, mục 21.3;
 * Janeway's Immunobiology):
 * - Lần 1: chậm (kháng thể xuất hiện sau khoảng một tuần), thấp, IgM lên trước rồi IgG.
 * - Lần 2: nhanh (vài ngày), cao gấp hàng chục lần, chủ yếu IgG, nhờ tế bào nhớ.
 * - Sau mỗi lần, kháng thể giảm dần nhưng còn lại một mức nền nhờ tế bào plasma sống lâu.
 * - Vaccine gây đáp ứng giống lần 1 nhưng không có mầm bệnh nhân lên, nên không ốm.
 * Mầm bệnh nhân lên theo hàm mũ và bị đáp ứng miễn dịch (đại diện bằng tổng kháng thể, cộng một phần
 * bẩm sinh cố định) dập dần; "ốm" khi lượng mầm bệnh vượt ngưỡng triệu chứng.
 */

export type ExposureKind = 'infection' | 'vaccine';

/** Đơn vị tuỳ ý: 1 = đỉnh IgG của lần đáp ứng đầu */
interface Pulse {
  lag: number;
  peak: number;
  height: number;
  /** Hằng số thời gian giảm sau đỉnh (ngày) */
  decay: number;
}

const IGM: readonly [Pulse, Pulse] = [
  { lag: 4, peak: 10, height: 0.7, decay: 6 },
  { lag: 2, peak: 5, height: 0.35, decay: 5 },
];
const IGG: readonly [Pulse, Pulse] = [
  { lag: 7, peak: 17, height: 1, decay: 25 },
  { lag: 1.5, peak: 7, height: 12, decay: 35 },
];
/** Phần kháng thể còn lại lâu dài so với đỉnh IgG, và chu kỳ bán rã của mức nền đó (ngày) */
const PLATEAU = 0.12;
const PLATEAU_HALF_LIFE = 5 * 365;

function pulse(p: Pulse, s: number) {
  if (s <= p.lag) return 0;
  if (s <= p.peak) {
    const x = (s - p.lag) / (p.peak - p.lag);
    return p.height * x * x * (3 - 2 * x);
  }
  return p.height * Math.exp(-(s - p.peak) / p.decay);
}

function plateau(p: Pulse, s: number) {
  if (s <= p.peak) return 0;
  const rise = 1 - Math.exp(-(s - p.peak) / p.decay);
  return p.height * PLATEAU * rise * Math.pow(0.5, (s - p.peak) / PLATEAU_HALF_LIFE);
}

export interface Exposure {
  day: number;
  kind: ExposureKind;
}

/** Lượng IgM và IgG ở ngày `day` (đơn vị tương đối) */
export function antibodiesAt(exposures: readonly Exposure[], day: number) {
  let igm = 0;
  let igg = 0;
  exposures.forEach((e, i) => {
    const s = day - e.day;
    if (s <= 0) return;
    const k = i === 0 ? 0 : 1;
    igm += pulse(IGM[k], s);
    igg += pulse(IGG[k], s) + plateau(IGG[k], s);
  });
  return { igm, igg };
}

/** Tốc độ nhân lên của mầm bệnh khi chưa bị cản (log tự nhiên mỗi ngày) */
const GROWTH = 2;
/** Sức dập của đáp ứng miễn dịch: phần bẩm sinh cố định và theo mỗi đơn vị kháng thể */
const INNATE = 0.3;
const KILL = 2.5;
/** Lượng mầm bệnh ban đầu và ngưỡng có triệu chứng (log10, đơn vị tương đối) */
const START_LOG10 = 0;
export const SYMPTOM_LOG10 = 4;
const STEP = 0.1;

export interface Course {
  /** log10 lượng mầm bệnh theo từng bước ngày (null = đã bị dọn sạch) */
  pathogen: (number | null)[];
  peakLog10: number;
  /** Số ngày có triệu chứng */
  sickDays: number;
  /** Ngày mầm bệnh bị dọn sạch (tính từ lúc nhiễm) */
  clearedDay: number | null;
}

/**
 * Diễn tiến của một lần nhiễm bắt đầu ở `exposures[index].day`, trong `days` ngày. Vaccine không có
 * mầm bệnh nhân lên nên trả về null.
 */
export function infectionCourse(
  exposures: readonly Exposure[],
  index: number,
  days: number
): Course | null {
  const e = exposures[index];
  if (!e || e.kind === 'vaccine') return null;
  let ln = START_LOG10 * Math.LN10;
  let peak = ln;
  let sick = 0;
  let cleared: number | null = null;
  const out: (number | null)[] = [];
  for (let s = 0; s <= days + 1e-9; s += STEP) {
    if (cleared === null) {
      const { igm, igg } = antibodiesAt(exposures, e.day + s);
      ln += (GROWTH - INNATE - KILL * (igm + igg)) * STEP;
      peak = Math.max(peak, ln);
      if (ln / Math.LN10 > SYMPTOM_LOG10) sick += STEP;
      if (ln < 0 && s > 1) cleared = s;
    }
    out.push(cleared === null ? ln / Math.LN10 : null);
  }
  return {
    pathogen: out,
    peakLog10: peak / Math.LN10,
    sickDays: Math.round(sick),
    clearedDay: cleared === null ? null : Math.round(cleared * 10) / 10,
  };
}

export const COURSE_STEP = STEP;

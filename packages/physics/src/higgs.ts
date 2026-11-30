/**
 * Sự kiện ứng viên Higgs → 4 lepton của CMS (2011–2012): CERN Open Data, bản ghi 5200, CC0,
 * DOI 10.7483/OPENDATA.CMS.YGG7.333M. CMS chọn sẵn cho giáo dục và ghi rõ không phù hợp cho phân tích đầy
 * đủ, nên không dùng để tính độ tin cậy. Tải lại bằng `pnpm --filter @science/physics cms`.
 */
import data from '../data/cms-four-lepton.json';

export type LeptonChannel = '4mu' | '2e2mu' | '4e';
export const LEPTON_CHANNELS: readonly LeptonChannel[] = ['4mu', '2e2mu', '4e'];
export const CMS_YEARS = [2011, 2012] as const;

export interface FourLeptonEvent {
  /** Khối lượng bất biến của bốn lepton, GeV */
  mass: number;
  channel: LeptonChannel;
  year: number;
}
export const FOUR_LEPTON_EVENTS = data as readonly FourLeptonEvent[];

/** Đếm sự kiện theo từng cột rộng `width` GeV trong khoảng [min, max) */
export function massHistogram(
  events: readonly FourLeptonEvent[],
  { min, max, width }: { min: number; max: number; width: number }
): { from: number; count: number }[] {
  const bins = Array.from({ length: Math.ceil((max - min) / width) }, (_, i) => ({
    from: min + i * width,
    count: 0,
  }));
  for (const { mass } of events)
    if (mass >= min && mass < max) bins[Math.floor((mass - min) / width)]!.count += 1;
  return bins;
}

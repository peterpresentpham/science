/**
 * Các tế bào miễn dịch chính ở người.
 *
 * Nguồn số liệu chính: Wikipedia (bài "White blood cell", "Neutrophil", "Macrophage", "Plasma cell",
 * "Natural killer cell"…), OpenStax Anatomy & Physiology 2e, chương 21 (CC BY 4.0).
 * - `bloodShare`: tỉ lệ điển hình trong tổng số bạch cầu ở máu người lớn khoẻ mạnh (%). Chỉ có với
 *   các loại đếm được trong công thức máu; tế bào sống chủ yếu trong mô thì để trống.
 * - Số liệu là giá trị điển hình để hình dung, không dùng để đọc kết quả xét nghiệm.
 * Nội dung do AI soạn nháp, cần người có chuyên môn duyệt (xem docs/noi-dung.md).
 */

export type Localized = { vi: string; en: string };

/** Bẩm sinh: có sẵn, phản ứng trong vài phút–giờ, nhận diện "kiểu" mầm bệnh.
 * Thu được: phải "học", mất vài ngày, nhận diện đúng từng loại, có trí nhớ. */
export type Branch = 'innate' | 'adaptive';
/** Dòng tế bào gốc sinh ra nó trong tuỷ xương */
export type Lineage = 'myeloid' | 'lymphoid';

export interface ImmuneCell {
  slug: string;
  name: Localized;
  /** Tên ngắn dùng trên hình (vd. "NK", "T CD4") */
  short?: string;
  branch: Branch;
  lineage: Lineage;
  /** Việc chính, một câu */
  role: Localized;
  /** Sống ở đâu */
  where: Localized;
  /** Đường kính điển hình (µm) */
  sizeUm?: readonly [number, number];
  /** % trong tổng số bạch cầu ở máu */
  bloodShare?: number;
  lifespan?: Localized;
  /** Một điều thú vị */
  fact: Localized;
  source: string;
}

export const IMMUNE_CELLS: readonly ImmuneCell[] = [
  {
    slug: 'neutrophil',
    name: { vi: 'Bạch cầu trung tính', en: 'Neutrophil' },
    branch: 'innate',
    lineage: 'myeloid',
    role: {
      vi: 'Tới vết thương đầu tiên, nuốt và tiêu diệt vi khuẩn.',
      en: 'First to arrive at a wound; swallows and destroys bacteria.',
    },
    where: {
      vi: 'Máu, rồi vào mô khi có báo động',
      en: 'Blood, then tissue when the alarm sounds',
    },
    sizeUm: [10, 12],
    bloodShare: 62,
    lifespan: { vi: 'Vài giờ đến vài ngày', en: 'Hours to a few days' },
    fact: {
      vi: 'Mủ ở vết thương phần lớn là xác bạch cầu trung tính. Tuỷ xương làm ra khoảng 100 tỉ tế bào này mỗi ngày để bù lại.',
      en: 'Pus is mostly dead neutrophils. Your bone marrow makes about 100 billion of them every day to keep up.',
    },
    source: 'https://en.wikipedia.org/wiki/Neutrophil',
  },
  {
    slug: 'macrophage',
    name: { vi: 'Đại thực bào', en: 'Macrophage' },
    branch: 'innate',
    lineage: 'myeloid',
    role: {
      vi: 'Ăn vi khuẩn và tế bào chết, dọn dẹp vết thương, gọi thêm viện binh.',
      en: 'Eats bacteria and dead cells, cleans up the wound and calls for backup.',
    },
    where: { vi: 'Hầu hết các mô', en: 'Almost every tissue' },
    sizeUm: [20, 22],
    lifespan: { vi: 'Nhiều tháng', en: 'Months' },
    fact: {
      vi: 'Tên của nó nghĩa là "kẻ ăn lớn". Năm 1882 Metchnikoff phát hiện hiện tượng thực bào khi cắm gai vào ấu trùng sao biển và thấy tế bào kéo tới bao vây.',
      en: 'Its name means "big eater". In 1882 Metchnikoff discovered phagocytosis by sticking thorns into starfish larvae and watching cells swarm around them.',
    },
    source: 'https://en.wikipedia.org/wiki/Macrophage',
  },
  {
    slug: 'monocyte',
    name: { vi: 'Bạch cầu đơn nhân', en: 'Monocyte' },
    branch: 'innate',
    lineage: 'myeloid',
    role: {
      vi: 'Đi tuần trong máu; khi vào mô thì biến thành đại thực bào hoặc tế bào tua.',
      en: 'Patrols the blood; once in tissue it turns into a macrophage or a dendritic cell.',
    },
    where: { vi: 'Máu', en: 'Blood' },
    sizeUm: [15, 30],
    bloodShare: 5.3,
    lifespan: { vi: 'Vài giờ đến vài ngày trong máu', en: 'Hours to days in the blood' },
    fact: {
      vi: 'Là loại bạch cầu to nhất trong máu.',
      en: 'It is the largest white blood cell in the blood.',
    },
    source: 'https://en.wikipedia.org/wiki/Monocyte',
  },
  {
    slug: 'mast-cell',
    name: { vi: 'Dưỡng bào', en: 'Mast cell' },
    branch: 'innate',
    lineage: 'myeloid',
    role: {
      vi: 'Nằm sẵn dưới da, khi bị đánh thức thì xả histamin, làm mạch máu giãn ra.',
      en: 'Sits under the skin; when triggered it releases histamine, widening blood vessels.',
    },
    where: {
      vi: 'Da, niêm mạc, quanh mạch máu',
      en: 'Skin, mucous membranes, around blood vessels',
    },
    fact: {
      vi: 'Chỗ sưng đỏ, nóng và ngứa quanh vết muỗi đốt phần lớn là do histamin của dưỡng bào. Đây cũng là "thủ phạm" chính của dị ứng.',
      en: 'The red, warm, itchy bump of a mosquito bite is largely mast-cell histamine. They are also the main culprits in allergies.',
    },
    source: 'https://en.wikipedia.org/wiki/Mast_cell',
  },
  {
    slug: 'dendritic-cell',
    name: { vi: 'Tế bào tua', en: 'Dendritic cell' },
    branch: 'innate',
    lineage: 'myeloid',
    role: {
      vi: 'Lấy "mẫu" mầm bệnh rồi mang về hạch bạch huyết, chỉ cho tế bào T biết kẻ địch trông ra sao.',
      en: 'Grabs a "sample" of the germ and carries it to a lymph node to show T cells what the enemy looks like.',
    },
    where: { vi: 'Da, niêm mạc, hạch bạch huyết', en: 'Skin, mucous membranes, lymph nodes' },
    fact: {
      vi: 'Là cầu nối giữa hai lớp phòng thủ. Ralph Steinman phát hiện ra nó và nhận giải Nobel 2011, ba ngày sau khi ông mất.',
      en: 'It bridges the two lines of defence. Ralph Steinman discovered it and was awarded the 2011 Nobel Prize three days after his death.',
    },
    source: 'https://en.wikipedia.org/wiki/Dendritic_cell',
  },
  {
    slug: 'nk-cell',
    name: { vi: 'Tế bào giết tự nhiên', en: 'Natural killer cell' },
    short: 'NK',
    branch: 'innate',
    lineage: 'lymphoid',
    role: {
      vi: 'Giết tế bào nhiễm virus và tế bào ung thư mà không cần "học" trước.',
      en: 'Kills virus-infected and cancer cells without needing to learn first.',
    },
    where: { vi: 'Máu, gan, lách', en: 'Blood, liver, spleen' },
    fact: {
      vi: 'Nó kiểm tra "thẻ căn cước" trên bề mặt tế bào; tế bào nào giấu thẻ đi (một mẹo của virus) sẽ bị tiêu diệt.',
      en: 'It checks the "ID badge" on a cell’s surface; a cell that hides its badge (a common virus trick) gets destroyed.',
    },
    source: 'https://en.wikipedia.org/wiki/Natural_killer_cell',
  },
  {
    slug: 'eosinophil',
    name: { vi: 'Bạch cầu ưa axit', en: 'Eosinophil' },
    branch: 'innate',
    lineage: 'myeloid',
    role: {
      vi: 'Chống ký sinh trùng quá lớn để nuốt được, như giun.',
      en: 'Fights parasites too big to swallow, such as worms.',
    },
    where: { vi: 'Máu, ruột, phổi', en: 'Blood, gut, lungs' },
    sizeUm: [10, 12],
    bloodShare: 2.3,
    lifespan: { vi: '8–12 ngày', en: '8–12 days' },
    fact: {
      vi: 'Tên của nó đến từ thuốc nhuộm eosin: các hạt bên trong bắt màu đỏ cam dưới kính hiển vi.',
      en: 'Named after the dye eosin: its granules stain orange-red under the microscope.',
    },
    source: 'https://en.wikipedia.org/wiki/Eosinophil',
  },
  {
    slug: 'basophil',
    name: { vi: 'Bạch cầu ưa bazơ', en: 'Basophil' },
    branch: 'innate',
    lineage: 'myeloid',
    role: {
      vi: 'Giống dưỡng bào nhưng trôi trong máu; xả histamin khi viêm và dị ứng.',
      en: 'Like a mast cell but in the blood; releases histamine in inflammation and allergy.',
    },
    where: { vi: 'Máu', en: 'Blood' },
    sizeUm: [12, 15],
    bloodShare: 0.4,
    lifespan: { vi: 'Vài giờ đến vài ngày', en: 'Hours to a few days' },
    fact: {
      vi: 'Là loại bạch cầu hiếm nhất: chưa tới 1 trong 100 bạch cầu.',
      en: 'The rarest white blood cell: fewer than 1 in 100.',
    },
    source: 'https://en.wikipedia.org/wiki/Basophil',
  },
  {
    slug: 'helper-t',
    name: { vi: 'Tế bào T hỗ trợ', en: 'Helper T cell' },
    short: 'T CD4',
    branch: 'adaptive',
    lineage: 'lymphoid',
    role: {
      vi: 'Nhạc trưởng: khi nhận ra kẻ địch, nó bật đèn xanh cho tế bào B và các tế bào khác.',
      en: 'The conductor: once it recognises the enemy, it gives B cells and others the green light.',
    },
    where: { vi: 'Hạch bạch huyết, lách, máu', en: 'Lymph nodes, spleen, blood' },
    sizeUm: [7, 8],
    lifespan: { vi: 'Vài tuần đến nhiều năm', en: 'Weeks to years' },
    fact: {
      vi: 'HIV tấn công chính loại tế bào này; thiếu "nhạc trưởng", cả dàn phòng thủ thu được yếu đi.',
      en: 'HIV targets exactly this cell; without the conductor, the whole adaptive defence weakens.',
    },
    source: 'https://en.wikipedia.org/wiki/T_helper_cell',
  },
  {
    slug: 'cytotoxic-t',
    name: { vi: 'Tế bào T gây độc', en: 'Cytotoxic T cell' },
    short: 'T CD8',
    branch: 'adaptive',
    lineage: 'lymphoid',
    role: {
      vi: 'Tìm và giết đúng những tế bào của chính bạn đã bị virus chiếm.',
      en: 'Finds and kills your own cells that a virus has taken over.',
    },
    where: { vi: 'Hạch bạch huyết, máu, mô bị nhiễm', en: 'Lymph nodes, blood, infected tissue' },
    sizeUm: [7, 8],
    lifespan: { vi: 'Vài tuần đến nhiều năm', en: 'Weeks to years' },
    fact: {
      vi: 'Nó đục lỗ trên màng tế bào đích rồi bơm enzym vào, khiến tế bào đó tự huỷ.',
      en: 'It punches holes in the target’s membrane and injects enzymes that make the cell self-destruct.',
    },
    source: 'https://en.wikipedia.org/wiki/Cytotoxic_T_cell',
  },
  {
    slug: 'b-cell',
    name: { vi: 'Tế bào B', en: 'B cell' },
    branch: 'adaptive',
    lineage: 'lymphoid',
    role: {
      vi: 'Mỗi tế bào B mang một loại "ổ khoá" riêng; tế bào nào khớp với mầm bệnh sẽ nhân lên và làm ra kháng thể.',
      en: 'Each B cell carries its own kind of "lock"; the ones that fit the germ multiply and make antibodies.',
    },
    where: { vi: 'Hạch bạch huyết, lách, máu', en: 'Lymph nodes, spleen, blood' },
    sizeUm: [7, 8],
    lifespan: { vi: 'Vài tuần đến nhiều năm', en: 'Weeks to years' },
    fact: {
      vi: 'Chữ "B" đến từ túi Fabricius ở gà, nơi tế bào này được phát hiện lần đầu.',
      en: 'The "B" comes from the bursa of Fabricius in chickens, where these cells were first found.',
    },
    source: 'https://en.wikipedia.org/wiki/B_cell',
  },
  {
    slug: 'plasma-cell',
    name: { vi: 'Tương bào', en: 'Plasma cell' },
    branch: 'adaptive',
    lineage: 'lymphoid',
    role: {
      vi: 'Tế bào B đã "tốt nghiệp": một nhà máy chỉ làm đúng một loại kháng thể.',
      en: 'A "graduated" B cell: a factory that makes a single kind of antibody.',
    },
    where: { vi: 'Hạch bạch huyết, lách, tuỷ xương', en: 'Lymph nodes, spleen, bone marrow' },
    fact: {
      vi: 'Một tương bào có thể tiết ra hàng trăm đến hàng nghìn phân tử kháng thể mỗi giây.',
      en: 'A single plasma cell can release hundreds to thousands of antibody molecules per second.',
    },
    source: 'https://en.wikipedia.org/wiki/Plasma_cell',
  },
  {
    slug: 'memory-cell',
    name: { vi: 'Tế bào nhớ', en: 'Memory cell' },
    branch: 'adaptive',
    lineage: 'lymphoid',
    role: {
      vi: 'Tế bào B và T ở lại sau trận chiến, nhớ mặt kẻ địch để lần sau phản ứng nhanh hơn.',
      en: 'B and T cells that stay after the battle, remembering the enemy so the next response is faster.',
    },
    where: { vi: 'Hạch bạch huyết, tuỷ xương, máu', en: 'Lymph nodes, bone marrow, blood' },
    lifespan: { vi: 'Nhiều năm, có loại cả đời', en: 'Years, some for life' },
    fact: {
      vi: 'Vaccine hoạt động nhờ chính các tế bào này: cơ thể được "tập trận" mà không phải mắc bệnh thật.',
      en: 'Vaccines work through these very cells: the body gets a drill without having the real disease.',
    },
    source: 'https://en.wikipedia.org/wiki/Memory_B_cell',
  },
];

export const CELL_BY_SLUG: ReadonlyMap<string, ImmuneCell> = new Map(
  IMMUNE_CELLS.map((c) => [c.slug, c])
);

export const cellsByBranch = (branch: Branch) => IMMUNE_CELLS.filter((c) => c.branch === branch);

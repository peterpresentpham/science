/**
 * Cây cảnh nhỏ: 12 cây mẫu đầu tiên, chọn để minh hoạ các cơ chế tạo màu lá và dễ mua ở Việt Nam.
 *
 * - `regions`: các vùng màu trên lá và hỗn hợp sắc tố gần đúng của từng vùng (xem `pigments.ts`).
 *   Lượng sắc tố là ước lượng để màu tính ra giống ảnh thật, không phải số đo.
 * - Nhu cầu chăm sóc là mức chung theo Missouri Botanical Garden Plant Finder, RHS và Wikipedia; cây
 *   thật tuỳ giống và điều kiện nhà bạn.
 * Nội dung do AI soạn nháp, cần duyệt (xem docs/noi-dung.md).
 */
import type { PigmentMix } from './pigments';

type Localized = { vi: string; en: string };

/** Cơ chế tạo màu: lá xanh chuẩn, sắc tố che diệp lục, thiếu diệp lục, màu cấu trúc, đổi theo điều kiện */
export type ColorMechanism = 'green' | 'masked' | 'missing' | 'structural' | 'condition';
export const MECHANISMS: readonly ColorMechanism[] = [
  'green',
  'masked',
  'missing',
  'structural',
  'condition',
];

/** Kiểu hoa văn để vẽ lá minh hoạ */
export type LeafPattern =
  'plain' | 'marble' | 'margin' | 'veins' | 'spots' | 'stripes' | 'center' | 'tips' | 'shimmer';
/** Dáng lá */
export type LeafShape = 'heart' | 'sword' | 'oval' | 'triangle' | 'lance' | 'rosette' | 'frond';

export type RegionId = 'main' | 'accent' | 'underside';
export interface LeafRegion {
  id: RegionId;
  label: Localized;
  mix: PigmentMix;
}

export type Light = 'low' | 'medium' | 'bright' | 'sun';
export type Humidity = 'normal' | 'high';
/** Hợp với bình kín, bình hở, hay chỉ nên trồng chậu */
export type Terrarium = 'closed' | 'open' | 'none';

export interface Plant {
  slug: string;
  name: Localized;
  scientific: string;
  mechanisms: readonly ColorMechanism[];
  shape: LeafShape;
  pattern: LeafPattern;
  regions: readonly LeafRegion[];
  /** Vì sao lá có màu này, 1–3 câu */
  why: Localized;
  light: Light;
  humidity: Humidity;
  terrarium: Terrarium;
  water: Localized;
  fact: Localized;
  source: string;
}

const mix = (
  chlorophyllA: number,
  chlorophyllB: number,
  carotenoid: number,
  anthocyanin: number,
  structural = 0
): PigmentMix => ({ chlorophyllA, chlorophyllB, carotenoid, anthocyanin, structural });

const L = {
  green: { vi: 'Phần lá xanh', en: 'Green part' },
  leaf: { vi: 'Phiến lá', en: 'Leaf blade' },
  white: { vi: 'Mảng trắng', en: 'White patches' },
  margin: { vi: 'Viền lá', en: 'Leaf margin' },
  veins: { vi: 'Gân lá', en: 'Veins' },
  spots: { vi: 'Chấm hồng', en: 'Pink spots' },
  stripes: { vi: 'Sọc bạc', en: 'Silver stripes' },
  under: { vi: 'Mặt dưới lá', en: 'Underside' },
  centre: { vi: 'Giữa lá', en: 'Leaf centre' },
  tips: { vi: 'Chóp lá khi nắng gắt', en: 'Tips in strong sun' },
  sheen: { vi: 'Ánh lam (chỗ tối)', en: 'Blue sheen (in shade)' },
};

const GREEN = mix(1.1, 0.38, 0.3, 0);

export const PLANTS: readonly Plant[] = [
  {
    slug: 'pothos',
    name: { vi: 'Trầu bà', en: 'Pothos' },
    scientific: 'Epipremnum aureum',
    mechanisms: ['green'],
    shape: 'heart',
    pattern: 'plain',
    regions: [{ id: 'main', label: L.leaf, mix: GREEN }],
    why: {
      vi: 'Lá xanh "chuẩn": diệp lục nuốt gần hết ánh sáng đỏ và xanh lam, hắt lại phần lớn ánh sáng lục còn thừa.',
      en: 'A "standard" green leaf: chlorophyll swallows most red and blue light and bounces back much of the leftover green.',
    },
    light: 'low',
    humidity: 'normal',
    terrarium: 'open',
    water: {
      vi: 'Tưới khi lớp đất mặt khô khoảng 2–3 cm.',
      en: 'Water when the top 2–3 cm of soil is dry.',
    },
    fact: {
      vi: 'Chịu được góc phòng khá tối, nên là một trong những cây cảnh trong nhà phổ biến nhất thế giới.',
      en: 'It copes with fairly dim corners, which is why it is one of the most common houseplants in the world.',
    },
    source: 'https://en.wikipedia.org/wiki/Epipremnum_aureum',
  },
  {
    slug: 'marble-queen',
    name: { vi: 'Trầu bà cẩm thạch', en: 'Marble Queen pothos' },
    scientific: "Epipremnum aureum 'Marble Queen'",
    mechanisms: ['missing'],
    shape: 'heart',
    pattern: 'marble',
    regions: [
      { id: 'main', label: L.green, mix: GREEN },
      { id: 'accent', label: L.white, mix: mix(0.02, 0.01, 0.03, 0) },
    ],
    why: {
      vi: 'Mảng trắng là những tế bào gần như không có sắc tố: ánh sáng mọi màu đều bị hắt lại nên ta thấy trắng.',
      en: 'The white patches are cells with almost no pigment: light of every colour is bounced back, so we see white.',
    },
    light: 'medium',
    humidity: 'normal',
    terrarium: 'open',
    water: {
      vi: 'Như trầu bà xanh: để đất mặt khô rồi mới tưới.',
      en: 'Like green pothos: let the topsoil dry before watering.',
    },
    fact: {
      vi: 'Phần trắng không quang hợp được, nên cây lớn chậm hơn trầu bà xanh và cần chỗ sáng hơn.',
      en: 'The white parts cannot photosynthesise, so it grows more slowly than green pothos and needs a brighter spot.',
    },
    source: 'https://en.wikipedia.org/wiki/Epipremnum_aureum',
  },
  {
    slug: 'snake-plant-laurentii',
    name: { vi: 'Lưỡi hổ viền vàng', en: 'Snake plant Laurentii' },
    scientific: "Dracaena trifasciata 'Laurentii'",
    mechanisms: ['missing'],
    shape: 'sword',
    pattern: 'margin',
    regions: [
      { id: 'main', label: L.green, mix: mix(1.6, 0.55, 0.35, 0) },
      { id: 'accent', label: L.margin, mix: mix(0.04, 0.01, 0.55, 0) },
    ],
    why: {
      vi: 'Viền lá thiếu diệp lục nhưng vẫn còn carotenoid, sắc tố vàng cam vốn có trong mọi lá xanh, nay lộ ra.',
      en: 'The margin lacks chlorophyll but keeps carotenoids, the yellow-orange pigments present in every green leaf, which now show through.',
    },
    light: 'low',
    humidity: 'normal',
    terrarium: 'none',
    water: {
      vi: 'Rất ít: để đất khô hẳn rồi mới tưới; tưới thừa dễ thối gốc.',
      en: 'Very little: let the soil dry out completely; overwatering easily rots the base.',
    },
    fact: {
      vi: 'Giâm từ một khúc lá thì cây con thường mất viền vàng, vì viền là một lớp tế bào khác về di truyền (thể khảm).',
      en: 'Grown from a leaf cutting, the new plant usually loses the yellow edge, because the edge is a genetically different cell layer (a chimera).',
    },
    source: 'https://en.wikipedia.org/wiki/Dracaena_trifasciata',
  },
  {
    slug: 'fittonia',
    name: { vi: 'Cẩm nhung', en: 'Nerve plant' },
    scientific: 'Fittonia albivenis',
    mechanisms: ['masked'],
    shape: 'oval',
    pattern: 'veins',
    regions: [
      { id: 'main', label: L.green, mix: mix(1.4, 0.5, 0.32, 0) },
      { id: 'accent', label: L.veins, mix: mix(0.04, 0.01, 0.05, 0.42) },
    ],
    why: {
      vi: 'Dọc gân lá có ít diệp lục và nhiều anthocyanin, sắc tố đỏ tím cũng có trong bắp cải tím, nên gân hiện màu hồng.',
      en: 'Along the veins there is little chlorophyll and plenty of anthocyanin, the red-purple pigment also found in red cabbage, so the veins look pink.',
    },
    light: 'medium',
    humidity: 'high',
    terrarium: 'closed',
    water: {
      vi: 'Giữ đất luôn hơi ẩm, không để khô hẳn.',
      en: 'Keep the soil slightly moist; never let it dry out.',
    },
    fact: {
      vi: 'Khi thiếu nước cây gục rạp như "ngất xỉu", rồi đứng dậy lại sau vài giờ được tưới. Là cây kinh điển cho bình kín.',
      en: 'When thirsty it collapses as if it had fainted, then stands back up a few hours after watering. A classic closed-terrarium plant.',
    },
    source: 'https://en.wikipedia.org/wiki/Fittonia_albivenis',
  },
  {
    slug: 'polka-dot-plant',
    name: { vi: 'Cây chấm bi', en: 'Polka dot plant' },
    scientific: 'Hypoestes phyllostachya',
    mechanisms: ['masked', 'condition'],
    shape: 'oval',
    pattern: 'spots',
    regions: [
      { id: 'main', label: L.green, mix: mix(1.2, 0.42, 0.3, 0) },
      { id: 'accent', label: L.spots, mix: mix(0.02, 0.01, 0.04, 0.34) },
    ],
    why: {
      vi: 'Các chấm là những đám tế bào ít diệp lục, nhiều anthocyanin. Để chỗ tối, cây làm ít anthocyanin hơn nên chấm nhạt đi.',
      en: 'The spots are clusters of cells with little chlorophyll and lots of anthocyanin. In dim light the plant makes less anthocyanin, so the spots fade.',
    },
    light: 'bright',
    humidity: 'high',
    terrarium: 'open',
    water: { vi: 'Giữ đất hơi ẩm đều.', en: 'Keep the soil evenly moist.' },
    fact: {
      vi: 'Thiếu sáng, cây vươn dài và lá xanh dần. Bấm ngọn thường xuyên giúp cây rậm và giữ màu.',
      en: 'Short of light, it stretches and turns greener. Pinching the tips keeps it bushy and colourful.',
    },
    source: 'https://en.wikipedia.org/wiki/Hypoestes_phyllostachya',
  },
  {
    slug: 'tradescantia-zebrina',
    name: { vi: 'Thài lài tím', en: 'Inch plant' },
    scientific: 'Tradescantia zebrina',
    mechanisms: ['masked', 'condition'],
    shape: 'lance',
    pattern: 'stripes',
    regions: [
      { id: 'main', label: L.leaf, mix: mix(0.3, 0.1, 0.2, 0.85) },
      { id: 'accent', label: L.stripes, mix: mix(0.1, 0.035, 0.05, 0.05) },
      { id: 'underside', label: L.under, mix: mix(0.1, 0.03, 0.1, 1.4) },
    ],
    why: {
      vi: 'Lá vẫn có diệp lục và vẫn quang hợp, nhưng lớp anthocyanin dày nuốt ánh sáng lục, chỉ để lại đỏ và tím. Mặt dưới gần như toàn anthocyanin.',
      en: 'The leaf still has chlorophyll and still photosynthesises, but a thick layer of anthocyanin swallows green light, leaving red and violet. The underside is almost pure anthocyanin.',
    },
    light: 'bright',
    humidity: 'normal',
    terrarium: 'open',
    water: {
      vi: 'Tưới khi đất mặt khô; chịu khô tốt hơn chịu úng.',
      en: 'Water when the topsoil is dry; it tolerates drought better than soggy soil.',
    },
    fact: {
      vi: 'Để chỗ tối, màu tím nhạt đi và lá xanh hơn. Một đoạn ngọn cắm vào nước vài ngày đã ra rễ.',
      en: 'In dim light the purple fades and the leaves turn greener. A tip cutting in water roots within days.',
    },
    source: 'https://en.wikipedia.org/wiki/Tradescantia_zebrina',
  },
  {
    slug: 'purple-shamrock',
    name: { vi: 'Me tím', en: 'Purple shamrock' },
    scientific: 'Oxalis triangularis',
    mechanisms: ['masked'],
    shape: 'triangle',
    pattern: 'center',
    regions: [
      { id: 'main', label: L.leaf, mix: mix(0.3, 0.1, 0.22, 1.25) },
      { id: 'accent', label: L.centre, mix: mix(0.18, 0.06, 0.12, 0.9) },
    ],
    why: {
      vi: 'Anthocyanin dày đến mức che gần hết màu xanh của diệp lục bên dưới, nhưng lá vẫn quang hợp bình thường.',
      en: 'The anthocyanin is so dense that it hides almost all the green of the chlorophyll underneath, yet the leaf photosynthesises normally.',
    },
    light: 'bright',
    humidity: 'normal',
    terrarium: 'none',
    water: {
      vi: 'Tưới khi đất mặt khô. Cây có thể ngủ, rụng lá vài tuần rồi mọc lại từ củ.',
      en: 'Water when the topsoil is dry. It may go dormant, dropping its leaves for a few weeks before regrowing from its bulbs.',
    },
    fact: {
      vi: 'Lá cụp xuống như chiếc ô gấp khi trời tối và xoè ra vào buổi sáng (cử động theo ngày đêm).',
      en: 'The leaves fold down like a closed umbrella at dusk and open again in the morning (a day–night movement).',
    },
    source: 'https://en.wikipedia.org/wiki/Oxalis_triangularis',
  },
  {
    slug: 'coleus',
    name: { vi: 'Tía tô cảnh', en: 'Coleus' },
    scientific: 'Coleus scutellarioides',
    mechanisms: ['masked', 'condition'],
    shape: 'oval',
    pattern: 'center',
    regions: [
      { id: 'main', label: L.margin, mix: mix(1.2, 0.42, 0.32, 0) },
      { id: 'accent', label: L.centre, mix: mix(0.3, 0.1, 0.3, 1.1) },
    ],
    why: {
      vi: 'Mỗi vùng trên lá có tỉ lệ diệp lục và anthocyanin khác nhau. Cùng một cây, đưa ra chỗ sáng hơn thường đỏ đậm hơn.',
      en: 'Each zone of the leaf has a different mix of chlorophyll and anthocyanin. The same plant moved to brighter light usually turns a deeper red.',
    },
    light: 'bright',
    humidity: 'normal',
    terrarium: 'none',
    water: {
      vi: 'Giữ đất hơi ẩm; héo nhanh khi khô.',
      en: 'Keep slightly moist; it wilts quickly when dry.',
    },
    fact: {
      vi: 'Có hàng trăm giống với đủ kiểu màu; nhiều giống mới được chọn lọc để chịu được nắng trực tiếp.',
      en: 'There are hundreds of cultivars in every colour pattern; many newer ones are bred to take direct sun.',
    },
    source: 'https://en.wikipedia.org/wiki/Coleus_scutellarioides',
  },
  {
    slug: 'echeveria',
    name: { vi: 'Sen đá', en: 'Echeveria' },
    scientific: 'Echeveria',
    mechanisms: ['condition'],
    shape: 'rosette',
    pattern: 'tips',
    regions: [
      // Lớp phấn sáp tán xạ ánh sáng xanh lam: mô phỏng gần đúng bằng một chút "màu cấu trúc"
      { id: 'main', label: L.leaf, mix: mix(0.7, 0.26, 0.3, 0.05, 0.45) },
      { id: 'accent', label: L.tips, mix: mix(0.2, 0.07, 0.4, 0.8) },
    ],
    why: {
      vi: 'Nắng gắt, lạnh hay thiếu nước làm cây tích thêm anthocyanin và carotenoid như "kem chống nắng", nên chóp lá ửng đỏ. Lớp phấn sáp trắng làm lá trông xanh xám.',
      en: 'Strong sun, cold or drought make the plant build up extra anthocyanin and carotenoids as a kind of sunscreen, so the tips blush red. A white waxy bloom makes the leaves look grey-blue.',
    },
    light: 'sun',
    humidity: 'normal',
    terrarium: 'none',
    water: {
      vi: 'Tưới đẫm rồi để đất khô hẳn mới tưới lại. Không trồng trong bình kín: ẩm quá sẽ thối.',
      en: 'Soak, then let the soil dry out fully. Never in a closed terrarium: the humidity rots it.',
    },
    fact: {
      vi: 'Lớp phấn trắng trên lá giúp chắn nắng; chạm tay lau đi thì không mọc lại trên lá đó.',
      en: 'The white powder on the leaves helps shield them from sun; wipe it off and it does not grow back on that leaf.',
    },
    source: 'https://en.wikipedia.org/wiki/Echeveria',
  },
  {
    slug: 'calathea',
    name: { vi: 'Đuôi công', en: 'Calathea' },
    scientific: 'Goeppertia (Calathea)',
    mechanisms: ['masked'],
    shape: 'oval',
    pattern: 'veins',
    regions: [
      { id: 'main', label: L.leaf, mix: mix(1.5, 0.55, 0.32, 0) },
      { id: 'accent', label: L.veins, mix: mix(0.5, 0.18, 0.3, 0) },
      { id: 'underside', label: L.under, mix: mix(0.3, 0.1, 0.2, 1.2) },
    ],
    why: {
      vi: 'Mặt trên xanh như thường, mặt dưới đỏ tím vì anthocyanin. Vì sao nhiều cây ưa bóng có mặt dưới đỏ thì các nhà khoa học vẫn đang tranh luận.',
      en: 'The top is ordinary green; the underside is red-purple from anthocyanin. Why so many shade plants have red undersides is still debated by scientists.',
    },
    light: 'medium',
    humidity: 'high',
    terrarium: 'open',
    water: {
      vi: 'Giữ đất hơi ẩm đều; mép lá cháy nâu thường do không khí khô.',
      en: 'Keep evenly moist; brown, crispy edges usually mean dry air.',
    },
    fact: {
      vi: 'Lá dựng lên và khép lại vào buổi tối rồi hạ xuống ban ngày, nên họ cây này còn được gọi là "cây cầu nguyện".',
      en: 'Its leaves rise and close in the evening and lower during the day, which is why its family is nicknamed "prayer plants".',
    },
    source: 'https://en.wikipedia.org/wiki/Marantaceae',
  },
  {
    slug: 'peacock-begonia',
    name: { vi: 'Thu hải đường công', en: 'Peacock begonia' },
    scientific: 'Begonia pavonina',
    mechanisms: ['structural'],
    shape: 'oval',
    pattern: 'shimmer',
    regions: [
      { id: 'main', label: L.leaf, mix: mix(1.5, 0.55, 0.3, 0) },
      { id: 'accent', label: L.sheen, mix: mix(1.5, 0.55, 0.3, 0, 1) },
    ],
    why: {
      vi: 'Màu lam không đến từ chất màu mà từ cấu trúc: lục lạp biến đổi (iridoplast) có các lớp mỏng xếp chồng, hắt lại ánh sáng lam và giữ lại nhiều ánh sáng lục hơn, đúng loại ánh sáng còn lọt xuống tán rừng.',
      en: 'The blue is not a pigment but a structure: modified chloroplasts (iridoplasts) with stacked thin layers reflect blue light and keep more of the green light, exactly what filters down through a forest canopy.',
    },
    light: 'low',
    humidity: 'high',
    terrarium: 'closed',
    water: { vi: 'Giữ ẩm; cần độ ẩm không khí cao.', en: 'Keep moist; needs very humid air.' },
    fact: {
      vi: 'Ánh lam chỉ hiện ở chỗ gần như tối và nhạt dần khi đưa ra chỗ sáng. Trong ánh sáng rất yếu, iridoplast quang hợp tốt hơn lục lạp thường (Jacobs và cộng sự, Nature Plants, 2016).',
      en: 'The sheen appears only in near darkness and fades in bright light. In very dim light, iridoplasts photosynthesise better than ordinary chloroplasts (Jacobs et al., Nature Plants, 2016).',
    },
    source: 'https://bristol.ac.uk/news/2016/october/begonia.html',
  },
  {
    slug: 'peacock-spikemoss',
    name: { vi: 'Quyển bá lam', en: 'Peacock spikemoss' },
    scientific: 'Selaginella uncinata',
    mechanisms: ['structural'],
    shape: 'frond',
    pattern: 'shimmer',
    regions: [
      { id: 'main', label: L.leaf, mix: mix(1.3, 0.48, 0.3, 0) },
      { id: 'accent', label: L.sheen, mix: mix(1.3, 0.48, 0.3, 0, 0.85) },
    ],
    why: {
      vi: 'Giống thu hải đường công, ánh lam ở đây là màu cấu trúc: các lớp mỏng trong thành tế bào bề mặt lá giao thoa ánh sáng, hắt lại màu lam.',
      en: 'Like the peacock begonia, the blue here is structural colour: thin layers in the surface cell walls interfere with light and reflect blue.',
    },
    light: 'low',
    humidity: 'high',
    terrarium: 'closed',
    water: {
      vi: 'Giữ ẩm liên tục; khô một lần là cháy lá.',
      en: 'Keep constantly moist; one drying out scorches it.',
    },
    fact: {
      vi: 'Tên tiếng Anh có chữ "moss" nhưng không phải rêu: quyển bá thuộc một dòng thực vật có mạch rất cổ, xuất hiện từ trước cả khủng long.',
      en: 'Despite the name it is not a moss: spikemosses belong to an ancient line of vascular plants that predates the dinosaurs.',
    },
    source: 'https://en.wikipedia.org/wiki/Selaginella_uncinata',
  },
];

export const PLANT_BY_SLUG: ReadonlyMap<string, Plant> = new Map(PLANTS.map((p) => [p.slug, p]));

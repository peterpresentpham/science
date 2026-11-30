/**
 * Cây cảnh nhỏ: 30 cây mẫu, chọn để minh hoạ các cơ chế tạo màu lá và dễ mua ở Việt Nam.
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

/** Khi nào tưới: giữ ẩm đều, chờ đất mặt khô, hay chờ đất khô hẳn */
export type Dryness = 'moist' | 'topsoil' | 'dry';
/** Đất: giữ ẩm nhưng thoát nước, tơi thoáng, nhiều sỏi cát, hay không cần đất */
export type Soil = 'standard' | 'airy' | 'gritty' | 'none';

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
  dryness: Dryness;
  soil: Soil;
  /** Nên giữ trên mức này, °C (mức chung, làm tròn) */
  minTempC: number;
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
  silver: { vi: 'Mảng bạc', en: 'Silver areas' },
  pale: { vi: 'Vùng xanh nhạt', en: 'Pale green areas' },
  redVeins: { vi: 'Gân đỏ', en: 'Red veins' },
  redTips: { vi: 'Viền ửng đỏ khi nắng gắt', en: 'Edges blushed in strong sun' },
  bloomRed: { vi: 'Lá trong đỏ lên khi sắp ra hoa', en: 'Inner leaves turning red near flowering' },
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
    dryness: 'topsoil',
    soil: 'airy',
    minTempC: 15,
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
    dryness: 'topsoil',
    soil: 'airy',
    minTempC: 15,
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
    dryness: 'dry',
    soil: 'gritty',
    minTempC: 10,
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
    dryness: 'moist',
    soil: 'standard',
    minTempC: 15,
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
    dryness: 'moist',
    soil: 'standard',
    minTempC: 13,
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
    dryness: 'topsoil',
    soil: 'standard',
    minTempC: 10,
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
    dryness: 'topsoil',
    soil: 'standard',
    minTempC: 10,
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
    dryness: 'moist',
    soil: 'standard',
    minTempC: 10,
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
    dryness: 'dry',
    soil: 'gritty',
    minTempC: 5,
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
    dryness: 'moist',
    soil: 'airy',
    minTempC: 16,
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
    dryness: 'moist',
    soil: 'airy',
    minTempC: 16,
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
    dryness: 'moist',
    soil: 'standard',
    minTempC: 10,
    fact: {
      vi: 'Tên tiếng Anh có chữ "moss" nhưng không phải rêu: quyển bá thuộc một dòng thực vật có mạch rất cổ, xuất hiện từ trước cả khủng long.',
      en: 'Despite the name it is not a moss: spikemosses belong to an ancient line of vascular plants that predates the dinosaurs.',
    },
    source: 'https://en.wikipedia.org/wiki/Selaginella_uncinata',
  },
  {
    slug: 'zz-plant',
    name: { vi: 'Kim tiền', en: 'ZZ plant' },
    scientific: 'Zamioculcas zamiifolia',
    mechanisms: ['green'],
    shape: 'frond',
    pattern: 'plain',
    regions: [{ id: 'main', label: L.leaf, mix: mix(1.5, 0.55, 0.32, 0) }],
    why: {
      vi: 'Lá xanh đậm vì nhiều diệp lục. Lớp sáp bóng trên mặt lá giúp giảm mất nước.',
      en: 'The leaves are dark green because they are rich in chlorophyll. A glossy waxy layer helps reduce water loss.',
    },
    light: 'low',
    humidity: 'normal',
    terrarium: 'none',
    water: {
      vi: 'Để đất khô hẳn rồi mới tưới; thân rễ trữ nước nên dễ thối nếu úng.',
      en: 'Let the soil dry out fully; its rhizomes store water and rot easily if kept wet.',
    },
    dryness: 'dry',
    soil: 'gritty',
    minTempC: 12,
    fact: {
      vi: 'Một lá chét cắm xuống đất có thể mọc thành cây mới, nhưng rất chậm.',
      en: 'A single leaflet pushed into soil can grow into a new plant, though very slowly.',
    },
    source: 'https://en.wikipedia.org/wiki/Zamioculcas',
  },
  {
    slug: 'spider-plant',
    name: { vi: 'Cỏ lan chi', en: 'Spider plant' },
    scientific: 'Chlorophytum comosum',
    mechanisms: ['missing'],
    shape: 'sword',
    pattern: 'center',
    regions: [
      { id: 'main', label: L.green, mix: GREEN },
      { id: 'accent', label: L.white, mix: mix(0.03, 0.01, 0.05, 0) },
    ],
    why: {
      vi: 'Sọc nhạt giữa lá gần như không có diệp lục, nên hầu hết ánh sáng bị hắt lại. Có giống sọc nhạt nằm ở hai mép, có giống lá xanh hoàn toàn.',
      en: 'The pale central stripe has almost no chlorophyll, so most light bounces back. Some forms have pale edges instead, and some are plain green.',
    },
    light: 'medium',
    humidity: 'normal',
    terrarium: 'open',
    water: {
      vi: 'Tưới khi đất mặt khô; rễ mập trữ được nước.',
      en: 'Water when the topsoil is dry; its fleshy roots store water.',
    },
    dryness: 'topsoil',
    soil: 'standard',
    minTempC: 8,
    fact: {
      vi: 'Cây thả những thân dài mang cây con. Cây con chạm đất sẽ bén rễ.',
      en: 'It sends out long stems carrying plantlets, which root when they touch soil.',
    },
    source: 'https://en.wikipedia.org/wiki/Chlorophytum_comosum',
  },
  {
    slug: 'peace-lily',
    name: { vi: 'Lan ý', en: 'Peace lily' },
    scientific: 'Spathiphyllum wallisii',
    mechanisms: ['green'],
    shape: 'lance',
    pattern: 'plain',
    regions: [{ id: 'main', label: L.leaf, mix: mix(1.4, 0.5, 0.32, 0) }],
    why: {
      vi: 'Lá xanh đậm nhờ nhiều diệp lục, thường gặp ở cây tầng thấp trong rừng.',
      en: 'The leaves are dark green and rich in chlorophyll, as is common in plants of the forest floor.',
    },
    light: 'low',
    humidity: 'high',
    terrarium: 'none',
    water: {
      vi: 'Giữ đất hơi ẩm; cây rũ lá khi thiếu nước và thường hồi lại sau khi tưới.',
      en: 'Keep slightly moist; it droops when thirsty and usually recovers after watering.',
    },
    dryness: 'moist',
    soil: 'standard',
    minTempC: 13,
    fact: {
      vi: 'Phần trắng trông như cánh hoa thật ra là một chiếc lá biến đổi (mo). Hoa thật rất nhỏ, mọc dày trên trục ở giữa.',
      en: 'The white "petal" is really a modified leaf, the spathe. The true flowers are tiny and packed on the central spike.',
    },
    source: 'https://en.wikipedia.org/wiki/Spathiphyllum',
  },
  {
    slug: 'monstera',
    name: { vi: 'Trầu bà Nam Mỹ', en: 'Swiss cheese plant' },
    scientific: 'Monstera deliciosa',
    mechanisms: ['green'],
    shape: 'heart',
    pattern: 'plain',
    regions: [{ id: 'main', label: L.leaf, mix: mix(1.3, 0.47, 0.32, 0) }],
    why: {
      vi: 'Lá xanh nhờ diệp lục. Các lỗ và khe hình thành khi lá phát triển, không phải do sâu ăn.',
      en: 'The leaves are green from chlorophyll. The holes and splits form as the leaf develops; they are not insect damage.',
    },
    light: 'medium',
    humidity: 'normal',
    terrarium: 'none',
    water: {
      vi: 'Tưới khi lớp đất mặt khô; cây cần cọc để leo.',
      en: 'Water when the topsoil is dry; give it a pole to climb.',
    },
    dryness: 'topsoil',
    soil: 'airy',
    minTempC: 12,
    fact: {
      vi: 'Lá non của cây nhỏ chưa có lỗ. Một giả thuyết cho rằng lỗ giúp lá trải rộng hơn để bắt các đốm nắng lọt qua tán rừng.',
      en: 'Leaves on young plants have no holes. One hypothesis is that holes let a leaf spread wider and catch more passing sunflecks.',
    },
    source: 'https://en.wikipedia.org/wiki/Monstera_deliciosa',
  },
  {
    slug: 'heartleaf-philodendron',
    name: { vi: 'Trầu bà lá tim', en: 'Heartleaf philodendron' },
    scientific: 'Philodendron hederaceum',
    mechanisms: ['green'],
    shape: 'heart',
    pattern: 'plain',
    regions: [{ id: 'main', label: L.leaf, mix: GREEN }],
    why: {
      vi: 'Lá xanh "chuẩn" nhờ diệp lục. Các giống lá vàng chanh hoặc đốm có lượng sắc tố khác.',
      en: 'A "standard" green leaf coloured by chlorophyll. Lime or variegated cultivars have different amounts of pigment.',
    },
    light: 'low',
    humidity: 'normal',
    terrarium: 'open',
    water: { vi: 'Tưới khi đất mặt khô.', en: 'Water when the topsoil is dry.' },
    dryness: 'topsoil',
    soil: 'airy',
    minTempC: 13,
    fact: {
      vi: 'Ngoài tự nhiên cây leo lên thân cây khác bằng rễ mọc từ thân. Dễ nhầm với trầu bà thường, vốn thuộc một chi khác.',
      en: 'In the wild it climbs trees using roots along its stem. It is easily confused with pothos, which belongs to a different genus.',
    },
    source: 'https://en.wikipedia.org/wiki/Philodendron_hederaceum',
  },
  {
    slug: 'rubber-plant',
    name: { vi: 'Đa búp đỏ', en: 'Rubber plant' },
    scientific: 'Ficus elastica',
    mechanisms: ['green', 'masked'],
    shape: 'oval',
    pattern: 'plain',
    regions: [{ id: 'main', label: L.leaf, mix: mix(1.5, 0.55, 0.32, 0.15) }],
    why: {
      vi: 'Lá già có nhiều diệp lục. Ở các giống lá sẫm, anthocyanin làm lá ngả đỏ tía.',
      en: 'Mature leaves are rich in chlorophyll. In dark cultivars, anthocyanin adds a burgundy tint.',
    },
    light: 'bright',
    humidity: 'normal',
    terrarium: 'none',
    water: {
      vi: 'Tưới khi đất mặt khô; hạn chế đổi chỗ đột ngột vì cây dễ rụng lá.',
      en: 'Water when the topsoil is dry; avoid sudden moves, which can make it drop leaves.',
    },
    dryness: 'topsoil',
    soil: 'standard',
    minTempC: 12,
    fact: {
      vi: 'Ở Meghalaya (Ấn Độ), người dân dẫn rễ khí của loài cây này qua suối để tạo thành những cây cầu sống.',
      en: 'In Meghalaya, India, people guide the aerial roots of this species across streams to form living bridges.',
    },
    source: 'https://en.wikipedia.org/wiki/Ficus_elastica',
  },
  {
    slug: 'chinese-evergreen',
    name: { vi: 'Vạn niên thanh', en: 'Chinese evergreen' },
    scientific: 'Aglaonema commutatum',
    mechanisms: ['structural'],
    shape: 'lance',
    pattern: 'stripes',
    regions: [
      { id: 'main', label: L.green, mix: mix(1.2, 0.43, 0.3, 0) },
      { id: 'accent', label: L.silver, mix: mix(0.1, 0.035, 0.05, 0) },
    ],
    why: {
      vi: 'Mảng bạc ở lá nhiều loài đến từ khoảng khí nhỏ dưới lớp tế bào bề mặt, làm ánh sáng tán xạ. Cơ chế này đã được báo cáo ở một loài cùng chi; chưa có nguồn cho đúng loài này. Máy chỉ mô phỏng gần đúng bằng cách giảm sắc tố.',
      en: 'Silver areas on many leaves come from tiny air gaps beneath the surface cells, which scatter light. This has been reported in a related species; we have no source for this exact one. The lab only approximates it by lowering the pigments.',
    },
    light: 'low',
    humidity: 'normal',
    terrarium: 'none',
    water: {
      vi: 'Tưới khi đất mặt khô; tránh gió lạnh.',
      en: 'Water when the topsoil is dry; keep away from cold draughts.',
    },
    dryness: 'topsoil',
    soil: 'standard',
    minTempC: 15,
    fact: {
      vi: 'Nhiều giống lá hồng hoặc đỏ được lai tạo để làm cảnh và thường cần sáng hơn giống lá xanh.',
      en: 'Many pink and red cultivars have been bred as ornamentals, and they usually need more light than green ones.',
    },
    source: 'https://en.wikipedia.org/wiki/Aglaonema',
  },
  {
    slug: 'arrowhead-vine',
    name: { vi: 'Trầu bà mũi tên', en: 'Arrowhead vine' },
    scientific: 'Syngonium podophyllum',
    mechanisms: ['green'],
    shape: 'heart',
    pattern: 'center',
    regions: [
      { id: 'main', label: L.green, mix: GREEN },
      { id: 'accent', label: L.pale, mix: mix(0.35, 0.12, 0.14, 0) },
    ],
    why: {
      vi: 'Nhiều giống có vùng giữa lá xanh nhạt hơn. Máy mô phỏng vùng đó bằng lượng diệp lục thấp hơn.',
      en: 'Many cultivars have a paler green centre. The lab models it with less chlorophyll.',
    },
    light: 'medium',
    humidity: 'normal',
    terrarium: 'open',
    water: { vi: 'Tưới khi đất mặt khô.', en: 'Water when the topsoil is dry.' },
    dryness: 'topsoil',
    soil: 'airy',
    minTempC: 15,
    fact: {
      vi: 'Hình lá đổi theo tuổi: cây non có lá hình mũi tên, cây trưởng thành leo cao có lá chia nhiều thùy.',
      en: 'Its leaf shape changes with age: young plants have arrowhead leaves, while mature climbing plants have divided ones.',
    },
    source: 'https://en.wikipedia.org/wiki/Syngonium_podophyllum',
  },
  {
    slug: 'watermelon-peperomia',
    name: { vi: 'Trường sinh dưa hấu', en: 'Watermelon peperomia' },
    scientific: 'Peperomia argyreia',
    mechanisms: ['green'],
    shape: 'heart',
    pattern: 'stripes',
    regions: [
      { id: 'main', label: L.green, mix: mix(1.3, 0.47, 0.3, 0) },
      { id: 'accent', label: L.silver, mix: mix(0.1, 0.035, 0.05, 0) },
    ],
    why: {
      vi: 'Phần xanh đậm có màu từ diệp lục. Chưa có nguồn nghiên cứu riêng về cách tạo sọc bạc ở loài này; máy chỉ mô phỏng gần đúng bằng cách giảm sắc tố.',
      en: 'The dark green comes from chlorophyll. We have no species-specific study of the silver stripes; the lab only approximates them by lowering the pigments.',
    },
    light: 'medium',
    humidity: 'normal',
    terrarium: 'open',
    water: {
      vi: 'Để đất mặt khô rồi tưới; lá hơi mọng nên dễ úng.',
      en: 'Let the topsoil dry before watering; its slightly fleshy leaves make it prone to overwatering.',
    },
    dryness: 'topsoil',
    soil: 'airy',
    minTempC: 13,
    fact: {
      vi: 'Cùng họ Hồ tiêu với cây hồ tiêu. Tên gọi đến từ hoa văn trông như vỏ dưa hấu.',
      en: 'It belongs to the same family as black pepper. Its name comes from leaves that look like watermelon rind.',
    },
    source: 'https://en.wikipedia.org/wiki/Peperomia_argyreia',
  },
  {
    slug: 'chinese-money-plant',
    name: { vi: 'Cây đồng tiền Trung Hoa', en: 'Chinese money plant' },
    scientific: 'Pilea peperomioides',
    mechanisms: ['green'],
    shape: 'heart',
    pattern: 'plain',
    regions: [{ id: 'main', label: L.leaf, mix: mix(1.1, 0.4, 0.3, 0) }],
    why: {
      vi: 'Lá tròn có màu xanh từ diệp lục. Chấm nhạt trên mặt lá là chỗ cuống gắn vào phiến.',
      en: 'The round leaves get their green from chlorophyll. The pale dot on top is where the stalk joins the blade.',
    },
    light: 'bright',
    humidity: 'normal',
    terrarium: 'open',
    water: {
      vi: 'Tưới khi đất mặt khô; xoay chậu vì lá nghiêng về phía sáng.',
      en: 'Water when the topsoil is dry; turn the pot, as the leaves lean towards the light.',
    },
    dryness: 'topsoil',
    soil: 'standard',
    minTempC: 10,
    fact: {
      vi: 'Thập niên 1940, nhà truyền giáo Na Uy Agnar Espegren mang cây từ Trung Quốc về. Cây lan rộng phần lớn nhờ mọi người tặng nhau cây con.',
      en: 'In the 1940s, Norwegian missionary Agnar Espegren brought the plant home from China. It spread largely because people gave each other cuttings.',
    },
    source: 'https://en.wikipedia.org/wiki/Pilea_peperomioides',
  },
  {
    slug: 'prayer-plant',
    name: { vi: 'Cây cầu nguyện', en: 'Prayer plant' },
    scientific: 'Maranta leuconeura',
    mechanisms: ['masked'],
    shape: 'oval',
    pattern: 'veins',
    regions: [
      { id: 'main', label: L.green, mix: mix(1.3, 0.47, 0.32, 0) },
      { id: 'accent', label: L.redVeins, mix: mix(0.1, 0.03, 0.1, 0.7) },
    ],
    why: {
      vi: 'Ở giống gân đỏ, máy mô phỏng gân bằng nhiều anthocyanin và ít diệp lục. Những giống khác có gân xanh nhạt hoặc trắng bạc.',
      en: 'For red-veined forms, the lab models the veins with plenty of anthocyanin and little chlorophyll. Other forms have pale green or silvery veins.',
    },
    light: 'medium',
    humidity: 'high',
    terrarium: 'open',
    water: { vi: 'Giữ đất hơi ẩm đều.', en: 'Keep evenly moist.' },
    dryness: 'moist',
    soil: 'airy',
    minTempC: 15,
    fact: {
      vi: 'Ban đêm lá dựng lên như hai bàn tay chắp lại, ban ngày hạ xuống.',
      en: 'At night its leaves rise like praying hands; by day they lower again.',
    },
    source: 'https://en.wikipedia.org/wiki/Maranta_leuconeura',
  },
  {
    slug: 'creeping-fig',
    name: { vi: 'Thằn lằn', en: 'Creeping fig' },
    scientific: 'Ficus pumila',
    mechanisms: ['green'],
    shape: 'heart',
    pattern: 'plain',
    regions: [{ id: 'main', label: L.leaf, mix: GREEN }],
    why: {
      vi: 'Lá xanh nhờ diệp lục. Lá ở cành bám nhỏ và mỏng, lá ở cành mang quả lớn và dày hơn.',
      en: 'The leaves are green from chlorophyll. Clinging stems carry small, thin leaves; fruiting stems carry larger, thicker ones.',
    },
    light: 'medium',
    humidity: 'high',
    terrarium: 'closed',
    water: {
      vi: 'Giữ ẩm; lá mỏng khô rất nhanh.',
      en: 'Keep moist; its thin leaves dry out quickly.',
    },
    dryness: 'moist',
    soil: 'standard',
    minTempC: 5,
    fact: {
      vi: 'Cây bám tường bằng rễ nhỏ. Trong bình kín cây lớn nhanh, cần cắt tỉa để không lấn cây khác.',
      en: 'It clings to walls with small roots. In a closed terrarium it grows fast and needs trimming so it does not smother other plants.',
    },
    source: 'https://en.wikipedia.org/wiki/Ficus_pumila',
  },
  {
    slug: 'maidenhair-fern',
    name: { vi: 'Dương xỉ tóc thần', en: 'Delta maidenhair fern' },
    scientific: 'Adiantum raddianum',
    mechanisms: ['green'],
    shape: 'frond',
    pattern: 'plain',
    regions: [{ id: 'main', label: L.leaf, mix: mix(0.8, 0.28, 0.22, 0) }],
    why: {
      vi: 'Lá chét mỏng có màu xanh từ diệp lục. Cuống lá sẫm gần như đen.',
      en: 'The thin leaflets are green from chlorophyll, while the stalks are almost black.',
    },
    light: 'medium',
    humidity: 'high',
    terrarium: 'closed',
    water: {
      vi: 'Giữ ẩm liên tục; để khô một lần là lá quăn khô.',
      en: 'Keep constantly moist; drying out once shrivels the fronds.',
    },
    dryness: 'moist',
    soil: 'standard',
    minTempC: 10,
    fact: {
      vi: 'Tên Adiantum bắt nguồn từ tiếng Hy Lạp, nghĩa là "không bị ướt": nước đọng thành giọt rồi lăn khỏi lá.',
      en: 'The name Adiantum comes from the Greek for "unwetted": water beads up and rolls off its fronds.',
    },
    source: 'https://en.wikipedia.org/wiki/Adiantum',
  },
  {
    slug: 'boston-fern',
    name: { vi: 'Dương xỉ Boston', en: 'Boston fern' },
    scientific: 'Nephrolepis exaltata',
    mechanisms: ['green'],
    shape: 'frond',
    pattern: 'plain',
    regions: [{ id: 'main', label: L.leaf, mix: mix(0.95, 0.34, 0.26, 0) }],
    why: {
      vi: 'Lá xanh nhờ diệp lục. Các chấm nâu xếp đều ở mặt dưới thường là ổ bào tử, không phải sâu bệnh.',
      en: 'The fronds are green from chlorophyll. Regular brown dots underneath are usually spore clusters, not pests.',
    },
    light: 'medium',
    humidity: 'high',
    terrarium: 'none',
    water: {
      vi: 'Giữ đất ẩm đều, không để ngập nước.',
      en: 'Keep evenly moist but not waterlogged.',
    },
    dryness: 'moist',
    soil: 'standard',
    minTempC: 10,
    fact: {
      vi: 'Dương xỉ không có hoa hay hạt; chúng sinh sản bằng bào tử.',
      en: 'Ferns have no flowers or seeds; they reproduce by spores.',
    },
    source: 'https://en.wikipedia.org/wiki/Nephrolepis_exaltata',
  },
  {
    slug: 'jewel-orchid',
    name: { vi: 'Lan gấm', en: 'Jewel orchid' },
    scientific: 'Ludisia discolor',
    mechanisms: ['masked'],
    shape: 'oval',
    pattern: 'veins',
    regions: [
      { id: 'main', label: L.leaf, mix: mix(0.8, 0.28, 0.25, 1) },
      { id: 'accent', label: L.redVeins, mix: mix(0.1, 0.03, 0.1, 0.6) },
    ],
    why: {
      vi: 'Máy mô phỏng phiến lá sẫm bằng diệp lục cùng nhiều anthocyanin, còn gân sáng hơn vì ít sắc tố hơn.',
      en: 'The lab models the dark blade with chlorophyll plus plenty of anthocyanin; the veins are brighter because they contain less pigment.',
    },
    light: 'low',
    humidity: 'high',
    terrarium: 'open',
    water: {
      vi: 'Giữ hơi ẩm; thân mọng dễ thối nếu úng.',
      en: 'Keep slightly moist; its fleshy stems rot if waterlogged.',
    },
    dryness: 'moist',
    soil: 'airy',
    minTempC: 15,
    fact: {
      vi: 'Nhiều loài lan được trồng vì hoa; loài này thường được trồng vì lá. Cây mọc trên mặt đất, không bám trên cây khác như nhiều loài lan.',
      en: 'Many orchids are grown for their flowers, but this one is usually grown for its leaves. It grows on the ground rather than on trees, as many orchids do.',
    },
    source: 'https://en.wikipedia.org/wiki/Ludisia',
  },
  {
    slug: 'jade-plant',
    name: { vi: 'Ngọc bích', en: 'Jade plant' },
    scientific: 'Crassula ovata',
    mechanisms: ['condition'],
    shape: 'rosette',
    pattern: 'tips',
    regions: [
      { id: 'main', label: L.leaf, mix: mix(1, 0.36, 0.28, 0) },
      { id: 'accent', label: L.redTips, mix: mix(0.3, 0.1, 0.3, 0.8) },
    ],
    why: {
      vi: 'Nắng mạnh có thể làm viền lá ửng đỏ. Máy mô phỏng phần này bằng cách tăng anthocyanin.',
      en: 'Strong sun can make the leaf edges blush red. The lab models this by adding anthocyanin.',
    },
    light: 'sun',
    humidity: 'normal',
    terrarium: 'none',
    water: { vi: 'Tưới đẫm rồi để đất khô hẳn.', en: 'Soak, then let the soil dry out fully.' },
    dryness: 'dry',
    soil: 'gritty',
    minTempC: 8,
    fact: {
      vi: 'Cây quang hợp kiểu CAM: lấy CO₂ chủ yếu vào ban đêm để bớt mất nước. Chữ C trong CAM bắt nguồn từ tên họ Crassulaceae của cây này.',
      en: 'It uses CAM photosynthesis, taking in CO₂ mainly at night to save water. The C in CAM comes from its family, Crassulaceae.',
    },
    source: 'https://en.wikipedia.org/wiki/Crassula_ovata',
  },
  {
    slug: 'aloe-vera',
    name: { vi: 'Nha đam', en: 'Aloe vera' },
    scientific: 'Aloe vera',
    mechanisms: ['condition'],
    shape: 'rosette',
    pattern: 'tips',
    regions: [
      { id: 'main', label: L.leaf, mix: mix(0.75, 0.27, 0.25, 0, 0.2) },
      { id: 'accent', label: L.redTips, mix: mix(0.4, 0.14, 0.3, 0.6) },
    ],
    why: {
      vi: 'Lá thường xanh xám. Nắng gắt hoặc khô hạn có thể làm lá ngả đỏ nâu; máy mô phỏng màu này bằng anthocyanin.',
      en: 'The leaves are usually grey-green. Strong sun or drought can turn them reddish brown; the lab models this with anthocyanin.',
    },
    light: 'sun',
    humidity: 'normal',
    terrarium: 'none',
    water: {
      vi: 'Tưới đẫm rồi để đất khô hẳn; tưới ít hơn khi trời lạnh.',
      en: 'Soak, then let the soil dry out fully; water less in cool weather.',
    },
    dryness: 'dry',
    soil: 'gritty',
    minTempC: 8,
    fact: {
      vi: 'Phần gel trong lá là mô trữ nước. Giống cây ngọc bích, nha đam quang hợp kiểu CAM.',
      en: 'The gel inside its leaves is water-storing tissue. Like the jade plant, it uses CAM photosynthesis.',
    },
    source: 'https://en.wikipedia.org/wiki/Aloe_vera',
  },
  {
    slug: 'air-plant',
    name: { vi: 'Cây không khí', en: 'Air plant' },
    scientific: 'Tillandsia ionantha',
    mechanisms: ['condition'],
    shape: 'rosette',
    pattern: 'tips',
    regions: [
      { id: 'main', label: L.leaf, mix: mix(0.5, 0.18, 0.2, 0) },
      { id: 'accent', label: L.bloomRed, mix: mix(0.2, 0.07, 0.2, 0.8) },
    ],
    why: {
      vi: 'Khi sắp ra hoa, các lá bên trong thường chuyển đỏ. Máy mô phỏng màu này bằng anthocyanin.',
      en: 'Its inner leaves often turn red around flowering. The lab models this with anthocyanin.',
    },
    light: 'bright',
    humidity: 'normal',
    terrarium: 'open',
    water: {
      vi: 'Ngâm khoảng 20–30 phút mỗi tuần, rũ nước rồi để khô nơi thoáng gió.',
      en: 'Soak for about 20–30 minutes once a week, shake off the water and let it dry in moving air.',
    },
    dryness: 'dry',
    soil: 'none',
    minTempC: 10,
    fact: {
      vi: 'Cây lấy nước và khoáng qua những vảy nhỏ trên lá; rễ chủ yếu dùng để bám.',
      en: 'It takes in water and minerals through tiny scales on its leaves; its roots mainly anchor it.',
    },
    source: 'https://en.wikipedia.org/wiki/Tillandsia_ionantha',
  },
];

export const PLANT_BY_SLUG: ReadonlyMap<string, Plant> = new Map(PLANTS.map((p) => [p.slug, p]));

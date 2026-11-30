import { defineReactions } from '../../src/reaction';
import { aq, C, color, COLORLESS, METAL, sp } from './helpers';

const sulfur = color('#f1ecc0', 'Trắng vàng nhạt', 'Pale yellowish white', 0.8);
const cloudyBlue = color('#8db9e6', 'Xanh lam đục', 'Cloudy blue', 0.75);

/** Bổ sung: axit–bazơ, khí CO₂, kết tủa, thiosunfat. Để cuối danh sách để kệ hoá chất giữ dạng cũ. */
export const MORE = defineReactions([
  {
    id: 'bacl2-h2so4',
    title: {
      vi: 'Bari clorua + axit sunfuric: kết tủa trắng BaSO₄',
      en: 'Barium chloride + sulfuric acid: white BaSO₄',
    },
    equation: 'BaCl2 + H2SO4 -> BaSO4 + 2HCl',
    ionic: 'Ba2+ + SO4^2- -> BaSO4',
    category: ['precipitate'],
    grade: 11,
    reactants: [aq('BaCl2', { concentration: '0,5 M' }), aq('H2SO4', { concentration: '0,5 M' })],
    products: [sp('BaSO4', 's', { color: C.white }), aq('HCl')],
    conditions: { heat: false, light: false },
    observations: {
      solutionBefore: COLORLESS,
      solutionAfter: COLORLESS,
      precipitate: { formula: 'BaSO4', color: C.white, texture: 'fine', settles: true },
      heat: 'none',
      durationSec: 5,
      summary: {
        vi: 'Xuất hiện kết tủa trắng mịn, lắng dần xuống đáy.',
        en: 'A fine white precipitate forms and slowly settles.',
      },
    },
    explain: {
      vi: 'Ba²⁺ kết hợp với SO₄²⁻ tạo BaSO₄ rất ít tan. Kết tủa này không tan trong axit loãng, nên thường được dùng để nhận biết ion sunfat.',
      en: 'Ba²⁺ and SO₄²⁻ form BaSO₄, which is very poorly soluble. It does not dissolve in dilute acid, so it is often used to test for sulfate ions.',
    },
    safety: {
      level: 'danger',
      note: {
        vi: 'Muối bari tan rất độc nếu nuốt phải; axit gây bỏng. Đeo kính và găng tay. Thu gom chất thải.',
        en: 'Soluble barium salts are very toxic if swallowed, and the acid can burn. Wear goggles and gloves. Collect the waste.',
      },
    },
    source: 'https://en.wikipedia.org/wiki/Barium_sulfate',
  },
  {
    id: 'mgcl2-naoh',
    title: {
      vi: 'Magie clorua + natri hiđroxit: kết tủa trắng Mg(OH)₂',
      en: 'Magnesium chloride + sodium hydroxide: white Mg(OH)₂',
    },
    equation: 'MgCl2 + 2NaOH -> Mg(OH)2 + 2NaCl',
    ionic: 'Mg2+ + 2OH- -> Mg(OH)2',
    category: ['precipitate'],
    grade: 12,
    reactants: [aq('MgCl2', { concentration: '0,5 M' }), aq('NaOH', { concentration: '0,5 M' })],
    products: [sp('Mg(OH)2', 's', { color: C.white }), aq('NaCl')],
    conditions: { heat: false, light: false },
    observations: {
      solutionBefore: COLORLESS,
      solutionAfter: COLORLESS,
      precipitate: { formula: 'Mg(OH)2', color: C.white, texture: 'gelatinous', settles: true },
      heat: 'none',
      durationSec: 6,
      summary: {
        vi: 'Xuất hiện kết tủa trắng dạng keo.',
        en: 'A white gelatinous precipitate forms.',
      },
    },
    explain: {
      vi: 'Mg²⁺ kết hợp với OH⁻ tạo Mg(OH)₂ ít tan. Khác với Al(OH)₃ và Zn(OH)₂, kết tủa này không tan khi thêm NaOH dư.',
      en: 'Mg²⁺ and OH⁻ form poorly soluble Mg(OH)₂. Unlike Al(OH)₃ and Zn(OH)₂, it does not dissolve in excess NaOH.',
    },
    safety: {
      level: 'care',
      note: {
        vi: 'NaOH ăn da. Đeo kính và găng tay.',
        en: 'NaOH is corrosive. Wear goggles and gloves.',
      },
    },
    source: 'https://en.wikipedia.org/wiki/Magnesium_hydroxide',
  },
  {
    id: 'caoh2-na2co3',
    title: {
      vi: 'Nước vôi trong + natri cacbonat: kết tủa CaCO₃',
      en: 'Limewater + sodium carbonate: CaCO₃ precipitate',
    },
    equation: 'Ca(OH)2 + Na2CO3 -> CaCO3 + 2NaOH',
    ionic: 'Ca2+ + CO3^2- -> CaCO3',
    category: ['precipitate'],
    grade: 12,
    reactants: [aq('Ca(OH)2'), aq('Na2CO3', { concentration: '0,5 M' })],
    products: [sp('CaCO3', 's', { color: C.white }), aq('NaOH')],
    conditions: { heat: false, light: false },
    observations: {
      solutionBefore: COLORLESS,
      solutionAfter: COLORLESS,
      precipitate: { formula: 'CaCO3', color: C.white, texture: 'fine', settles: true },
      heat: 'none',
      durationSec: 5,
      summary: {
        vi: 'Nước vôi trong vẩn đục rồi có kết tủa trắng.',
        en: 'The limewater turns cloudy, then a white precipitate forms.',
      },
    },
    explain: {
      vi: 'Ca²⁺ kết hợp với CO₃²⁻ tạo CaCO₃ ít tan, còn NaOH ở lại trong dung dịch. Phản ứng này từng được dùng để sản xuất NaOH.',
      en: 'Ca²⁺ and CO₃²⁻ form poorly soluble CaCO₃, leaving NaOH in solution. This reaction was once used to make NaOH.',
    },
    safety: {
      level: 'care',
      note: {
        vi: 'Dung dịch có tính kiềm, có thể gây bỏng da và mắt. Đeo kính và găng tay.',
        en: 'The solution is alkaline and can burn skin and eyes. Wear goggles and gloves.',
      },
    },
    source: 'https://en.wikipedia.org/wiki/Sodium_hydroxide',
  },
  {
    id: 'na2co3-hcl',
    title: {
      vi: 'Natri cacbonat + axit clohiđric: sủi bọt CO₂',
      en: 'Sodium carbonate + hydrochloric acid: CO₂ bubbles',
    },
    equation: 'Na2CO3 + 2HCl -> 2NaCl + H2O + CO2',
    ionic: 'CO3^2- + 2H+ -> H2O + CO2',
    category: ['gas'],
    grade: 11,
    reactants: [aq('Na2CO3', { concentration: '1 M' }), aq('HCl', { concentration: '1 M' })],
    products: [aq('NaCl'), sp('H2O', 'l'), sp('CO2', 'g')],
    conditions: { heat: false, light: false },
    observations: {
      solutionBefore: COLORLESS,
      solutionAfter: COLORLESS,
      gas: { formula: 'CO2', rate: 'vigorous' },
      heat: 'none',
      durationSec: 6,
      summary: {
        vi: 'Sủi bọt khí không màu, dung dịch vẫn không màu.',
        en: 'Colourless gas bubbles form and the solution stays colourless.',
      },
    },
    explain: {
      vi: 'Khi có đủ axit, ion cacbonat nhận H⁺ tạo H₂CO₃. Chất này phân huỷ thành nước và CO₂. Nếu cho từ từ axit vào, lúc đầu chủ yếu tạo HCO₃⁻ nên có thể chưa thấy bọt khí.',
      en: 'With enough acid, carbonate ions gain H⁺ to form H₂CO₃, which breaks down into water and CO₂. If acid is added slowly, HCO₃⁻ forms first, so there may be no bubbles at the start.',
    },
    safety: {
      level: 'care',
      note: {
        vi: 'Axit có thể bắn khi sủi bọt. Không đậy kín ống nghiệm. Đeo kính và găng tay.',
        en: 'Acid may splash as it fizzes. Never seal the tube. Wear goggles and gloves.',
      },
    },
    source: 'https://en.wikipedia.org/wiki/Sodium_carbonate',
  },
  {
    id: 'zn-h2so4',
    title: { vi: 'Kẽm + axit sunfuric loãng: khí H₂', en: 'Zinc + dilute sulfuric acid: H₂ gas' },
    equation: 'Zn + H2SO4 -> ZnSO4 + H2',
    ionic: 'Zn + 2H+ -> Zn2+ + H2',
    category: ['displacement', 'redox', 'gas'],
    grade: 10,
    reactants: [
      sp('Zn', 's', { color: METAL.zn, form: 'granule' }),
      aq('H2SO4', { concentration: '1 M' }),
    ],
    products: [aq('ZnSO4'), sp('H2', 'g')],
    conditions: { heat: false, light: false },
    observations: {
      solutionBefore: COLORLESS,
      solutionAfter: COLORLESS,
      gas: { formula: 'H2', rate: 'moderate' },
      solid: {
        vi: 'Viên kẽm tan dần, có bọt khí bám trên bề mặt.',
        en: 'The zinc slowly dissolves, with bubbles on its surface.',
      },
      heat: 'exo',
      durationSec: 10,
      summary: {
        vi: 'Viên kẽm tan dần và sủi bọt khí không màu.',
        en: 'The zinc slowly dissolves and gives off colourless bubbles.',
      },
    },
    explain: {
      vi: 'Kẽm khử H⁺ thành H₂ và bị oxi hoá thành Zn²⁺. Với H₂SO₄ đặc, sản phẩm có thể khác.',
      en: 'Zinc reduces H⁺ to H₂ and is oxidised to Zn²⁺. Concentrated H₂SO₄ can give different products.',
    },
    safety: {
      level: 'danger',
      note: {
        vi: 'H₂ rất dễ cháy nổ, axit gây bỏng. Tránh xa lửa và làm ở nơi thoáng. Đeo kính và găng tay.',
        en: 'H₂ is highly flammable and explosive, and the acid can burn. Keep away from flames and ventilate. Wear goggles and gloves.',
      },
    },
    source: 'https://en.wikipedia.org/wiki/Zinc',
  },
  {
    id: 'cuoh2-h2so4',
    title: {
      vi: 'Cu(OH)₂ tan trong axit sunfuric: dung dịch xanh lam',
      en: 'Cu(OH)₂ dissolves in sulfuric acid: blue solution',
    },
    equation: 'Cu(OH)2 + H2SO4 -> CuSO4 + 2H2O',
    ionic: 'Cu(OH)2 + 2H+ -> Cu2+ + 2H2O',
    category: ['neutralization', 'color-change'],
    grade: 11,
    reactants: [
      sp('Cu(OH)2', 's', { color: C.cuHydroxide }),
      aq('H2SO4', { concentration: '1 M' }),
    ],
    products: [aq('CuSO4', { color: C.cuSolution }), sp('H2O', 'l')],
    conditions: { heat: false, light: false },
    observations: {
      solutionBefore: cloudyBlue,
      solutionAfter: C.cuSolution,
      solid: { vi: 'Chất rắn xanh lam tan dần.', en: 'The blue solid gradually dissolves.' },
      heat: 'none',
      durationSec: 7,
      summary: {
        vi: 'Chất rắn xanh lam tan hết, dung dịch từ đục thành trong và có màu xanh lam.',
        en: 'The blue solid dissolves, and the cloudy mixture becomes a clear blue solution.',
      },
    },
    explain: {
      vi: 'Cu(OH)₂ là bazơ không tan nhưng phản ứng với axit. Trong dung dịch, ion Cu²⁺ liên kết với các phân tử nước và có màu xanh lam.',
      en: 'Cu(OH)₂ is an insoluble base, but it reacts with acid. In solution, Cu²⁺ ions are bound to water molecules and look blue.',
    },
    safety: {
      level: 'care',
      note: {
        vi: 'Axit gây bỏng; muối đồng có hại và độc với sinh vật nước. Đeo kính và găng tay.',
        en: 'The acid can burn. Copper salts are harmful and toxic to aquatic life. Wear goggles and gloves.',
      },
    },
    source: 'https://en.wikipedia.org/wiki/Copper(II)_hydroxide',
  },
  {
    id: 'cuo-h2so4',
    title: {
      vi: 'Đồng(II) oxit + axit sunfuric: dung dịch xanh lam',
      en: 'Copper(II) oxide + sulfuric acid: blue solution',
    },
    equation: 'CuO + H2SO4 -> CuSO4 + H2O',
    ionic: 'CuO + 2H+ -> Cu2+ + H2O',
    category: ['color-change'],
    grade: 10,
    reactants: [
      sp('CuO', 's', { color: C.blackSolid, form: 'powder' }),
      aq('H2SO4', { concentration: '1 M' }),
    ],
    products: [aq('CuSO4', { color: C.cuSolution }), sp('H2O', 'l')],
    conditions: { heat: true, light: false },
    observations: {
      solutionBefore: COLORLESS,
      solutionAfter: C.cuSolution,
      solid: { vi: 'Bột đen tan dần.', en: 'The black powder gradually dissolves.' },
      heat: 'none',
      durationSec: 12,
      summary: {
        vi: 'Khi đun nhẹ, bột CuO màu đen tan dần và dung dịch chuyển sang xanh lam.',
        en: 'With gentle heating, the black CuO powder dissolves and the solution turns blue.',
      },
    },
    explain: {
      vi: 'CuO là oxit bazơ, phản ứng với axit tạo muối và nước. Số oxi hoá của đồng vẫn là +2, nên đây không phải phản ứng oxi hoá khử.',
      en: 'CuO is a basic oxide that reacts with acid to form a salt and water. Copper stays at +2, so this is not a redox reaction.',
    },
    safety: {
      level: 'care',
      note: {
        vi: 'Đun nhẹ, không để sôi và hướng miệng ống ra xa người. Đeo kính và găng tay.',
        en: 'Heat gently without boiling, and point the tube away from people. Wear goggles and gloves.',
      },
    },
    source: 'https://en.wikipedia.org/wiki/Copper(II)_oxide',
  },
  {
    id: 'nahco3-vinegar',
    title: { vi: 'Baking soda + giấm: sủi bọt CO₂', en: 'Baking soda + vinegar: CO₂ fizz' },
    equation: 'NaHCO3 + CH3COOH -> CH3COONa + H2O + CO2',
    ionic: 'HCO3- + CH3COOH -> CH3COO- + H2O + CO2',
    category: ['gas', 'endothermic'],
    grade: 11,
    reactants: [
      sp('NaHCO3', 's', { color: C.white, form: 'powder' }),
      aq('CH3COOH', { concentration: '5%' }),
    ],
    products: [aq('CH3COONa'), sp('H2O', 'l'), sp('CO2', 'g')],
    conditions: { heat: false, light: false },
    observations: {
      solutionBefore: COLORLESS,
      solutionAfter: COLORLESS,
      gas: { formula: 'CO2', rate: 'vigorous' },
      heat: 'endo',
      durationSec: 7,
      summary: {
        vi: 'Hỗn hợp sủi bọt mạnh và lạnh đi.',
        en: 'The mixture fizzes strongly and gets colder.',
      },
    },
    explain: {
      vi: 'Axit axetic phản ứng với HCO₃⁻, giải phóng CO₂. Phản ứng thu nhiệt nên hỗn hợp lạnh đi.',
      en: 'Acetic acid reacts with HCO₃⁻ and releases CO₂. The reaction absorbs heat, so the mixture gets colder.',
    },
    safety: {
      level: 'safe',
      note: {
        vi: 'Không đậy kín bình: khí CO₂ có thể làm bình nổ. Tránh để giấm bắn vào mắt.',
        en: 'Never seal the container: CO₂ can make it burst. Keep vinegar out of your eyes.',
      },
    },
    source: 'https://en.wikipedia.org/wiki/Sodium_bicarbonate',
  },
  {
    id: 'na2s2o3-h2so4',
    title: {
      vi: 'Natri thiosunfat + axit sunfuric: vẩn đục lưu huỳnh',
      en: 'Sodium thiosulfate + sulfuric acid: cloudy sulfur',
    },
    equation: 'Na2S2O3 + H2SO4 -> Na2SO4 + S + SO2 + H2O',
    ionic: 'S2O3^2- + 2H+ -> S + SO2 + H2O',
    category: ['precipitate', 'redox'],
    grade: 10,
    reactants: [aq('Na2S2O3', { concentration: '0,1 M' }), aq('H2SO4', { concentration: '0,1 M' })],
    products: [aq('Na2SO4'), sp('S', 's', { color: sulfur }), sp('SO2', 'g'), sp('H2O', 'l')],
    conditions: { heat: false, light: false },
    observations: {
      solutionBefore: COLORLESS,
      solutionAfter: COLORLESS,
      precipitate: { formula: 'S', color: sulfur, texture: 'fine', settles: false },
      gas: { formula: 'SO2', rate: 'slow', smell: { vi: 'Mùi hắc', en: 'Pungent smell' } },
      heat: 'none',
      durationSec: 12,
      summary: {
        vi: 'Sau một lúc, dung dịch vẩn đục màu trắng vàng và có mùi hắc của SO₂.',
        en: 'After a while, the solution turns a cloudy yellowish white and smells of pungent SO₂.',
      },
    },
    explain: {
      vi: 'Trong axit, S₂O₃²⁻ phân huỷ thành S và SO₂. Các hạt lưu huỳnh nhỏ làm dung dịch đục dần. Đo thời gian dung dịch che khuất dấu X dưới đáy cốc là một cách so sánh tốc độ phản ứng.',
      en: 'In acid, S₂O₃²⁻ breaks down into S and SO₂. Tiny sulfur particles gradually cloud the solution. Timing how long they take to hide an X under the beaker is one way to compare reaction rates.',
    },
    safety: {
      level: 'danger',
      note: {
        vi: 'SO₂ độc và có thể gây khó thở, nhất là với người bị hen. Chỉ làm trong tủ hút với lượng nhỏ. Đeo kính và găng tay.',
        en: 'SO₂ is toxic and can cause breathing problems, especially with asthma. Use small amounts in a fume hood. Wear goggles and gloves.',
      },
    },
    source: 'https://en.wikipedia.org/wiki/Sodium_thiosulfate',
  },
  {
    id: 'i2-na2s2o3',
    title: {
      vi: 'Iot + natri thiosunfat: mất màu nâu',
      en: 'Iodine + sodium thiosulfate: brown colour disappears',
    },
    equation: 'I2 + 2Na2S2O3 -> 2NaI + Na2S4O6',
    ionic: 'I2 + 2S2O3^2- -> 2I- + S4O6^2-',
    category: ['redox', 'color-change'],
    grade: 12,
    reactants: [
      aq('I2', { color: C.iBrown, concentration: '0,05 M' }),
      aq('Na2S2O3', { concentration: '0,1 M' }),
    ],
    products: [aq('NaI'), aq('Na2S4O6')],
    conditions: { heat: false, light: false },
    observations: {
      solutionBefore: C.iBrown,
      solutionAfter: COLORLESS,
      heat: 'none',
      durationSec: 5,
      summary: {
        vi: 'Màu nâu của dung dịch iot nhạt dần rồi mất hẳn.',
        en: 'The brown iodine solution fades until it is colourless.',
      },
    },
    explain: {
      vi: 'I₂ bị khử thành I⁻, còn thiosunfat bị oxi hoá thành tetrathionat. Iot ít tan trong nước nên thường được hoà trong dung dịch KI. Phản ứng này được dùng trong chuẩn độ iot.',
      en: 'I₂ is reduced to I⁻, while thiosulfate is oxidised to tetrathionate. Iodine is poorly soluble in water, so it is usually dissolved in KI solution. This reaction is used in iodine titrations.',
    },
    safety: {
      level: 'care',
      note: {
        vi: 'Iot làm ố da và quần áo, hơi iot gây kích ứng. Đeo kính và găng tay.',
        en: 'Iodine stains skin and clothes, and its vapour is irritating. Wear goggles and gloves.',
      },
    },
    source: 'https://en.wikipedia.org/wiki/Iodometry',
  },
]);

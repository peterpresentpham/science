import { defineQuiz } from '../../src/quiz.ts';

/**
 * Cây cảnh; khớp nội dung các trang /biology/plants. Phần lớn là nội dung mở rộng; `grade` là trường bắt
 * buộc nên xếp tạm lớp 11 (chương trình có phần quang hợp).
 */
export default defineQuiz({
  id: 'plants',
  domain: 'biology',
  title: { vi: 'Cây cảnh và quang hợp', en: 'Houseplants and photosynthesis' },
  questions: [
    {
      id: 'plants-001',
      grade: 11,
      difficulty: 1,
      q: { vi: 'Vì sao phần lớn lá có màu xanh lục?', en: 'Why are most leaves green?' },
      explain: {
        vi: 'Diệp lục hấp thụ mạnh ánh sáng đỏ và lam. Ánh sáng lục bị hấp thụ ít hơn nên phần phản xạ tới mắt ta nhiều hơn.',
        en: 'Chlorophyll absorbs red and blue light strongly. Green is absorbed less, so more of it reaches our eyes.',
      },
      source: 'https://en.wikipedia.org/wiki/Chlorophyll',
      type: 'single',
      options: [
        {
          vi: 'Diệp lục phản xạ một phần ánh sáng lục',
          en: 'Chlorophyll reflects some green light',
        },
        { vi: 'Lá tự phát ra ánh sáng lục', en: 'Leaves give off green light' },
        { vi: 'Nước trong lá có màu lục', en: 'Water in leaves is green' },
        { vi: 'Carotenoid có màu lục', en: 'Carotenoids are green' },
      ],
      answer: 0,
    },
    {
      id: 'plants-002',
      grade: 11,
      difficulty: 1,
      q: {
        vi: 'Sắc tố nào thường làm lá có màu đỏ hoặc tím?',
        en: 'Which pigment often makes leaves red or purple?',
      },
      explain: {
        vi: 'Anthocyanin hấp thụ nhiều ánh sáng lục nên lá trông đỏ hoặc tím. Bên dưới lá vẫn có thể có diệp lục.',
        en: 'Anthocyanin absorbs much of the green light, making leaves look red or purple. Chlorophyll can still lie beneath.',
      },
      source: 'https://en.wikipedia.org/wiki/Anthocyanin',
      type: 'single',
      options: [
        { vi: 'Diệp lục a', en: 'Chlorophyll a' },
        { vi: 'Anthocyanin', en: 'Anthocyanin' },
        { vi: 'Diệp lục b', en: 'Chlorophyll b' },
        { vi: 'Cellulose', en: 'Cellulose' },
      ],
      answer: 1,
    },
    {
      id: 'plants-003',
      grade: 11,
      difficulty: 1,
      q: {
        vi: 'Mảng trắng trên lá đốm thường không quang hợp vì sao?',
        en: 'Why do white patches on variegated leaves usually not photosynthesise?',
      },
      explain: {
        vi: 'Tế bào ở vùng trắng thường thiếu diệp lục nên không bắt được ánh sáng để quang hợp.',
        en: 'Cells in the white areas usually lack chlorophyll, so they cannot capture light for photosynthesis.',
      },
      source: 'https://en.wikipedia.org/wiki/Variegation',
      type: 'single',
      options: [
        { vi: 'Chúng quá nóng', en: 'They are too hot' },
        { vi: 'Chúng có quá nhiều nước', en: 'They hold too much water' },
        { vi: 'Chúng thiếu diệp lục', en: 'They lack chlorophyll' },
        { vi: 'Chúng không có CO₂', en: 'They contain no CO₂' },
      ],
      answer: 2,
    },
    {
      id: 'plants-004',
      grade: 11,
      difficulty: 1,
      q: {
        vi: 'Quang hợp dùng những chất nào để tạo đường?',
        en: 'What does photosynthesis use to make sugar?',
      },
      explain: {
        vi: 'Nhờ năng lượng ánh sáng, cây dùng CO₂ và nước để tạo đường, đồng thời thải ra oxy.',
        en: 'Using light energy, plants make sugar from CO₂ and water and release oxygen.',
      },
      source: 'https://en.wikipedia.org/wiki/Photosynthesis',
      type: 'single',
      options: [
        { vi: 'Oxy và đường', en: 'Oxygen and sugar' },
        { vi: 'Nitơ và oxy', en: 'Nitrogen and oxygen' },
        { vi: 'Oxy và muối khoáng', en: 'Oxygen and minerals' },
        { vi: 'CO₂ và nước', en: 'CO₂ and water' },
      ],
      answer: 3,
    },
    {
      id: 'plants-005',
      grade: 11,
      difficulty: 1,
      q: {
        vi: 'Cây đang rũ lá. Nên làm gì trước?',
        en: 'A plant is drooping. What should you do first?',
      },
      explain: {
        vi: 'Cả thiếu nước lẫn úng đều làm cây rũ. Độ ẩm của đất giúp phân biệt.',
        en: 'Both dry and waterlogged plants can droop. Soil moisture helps tell them apart.',
      },
      source:
        'https://extension.umd.edu/resources/yard-garden/indoor-plants/indoor-plant-problems-nonliving',
      type: 'single',
      options: [
        { vi: 'Kiểm tra độ ẩm của đất', en: 'Check how wet the soil is' },
        { vi: 'Tưới thật nhiều', en: 'Water it heavily' },
        { vi: 'Bón nhiều phân', en: 'Add plenty of fertiliser' },
        { vi: 'Đưa ra nắng gắt', en: 'Move it into strong sun' },
      ],
      answer: 0,
    },
    {
      id: 'plants-006',
      grade: 11,
      difficulty: 1,
      q: { vi: 'Dương xỉ sinh sản bằng gì?', en: 'How do ferns reproduce?' },
      explain: {
        vi: 'Dương xỉ không có hoa hay hạt. Chúng tạo bào tử, thường ở mặt dưới lá.',
        en: 'Ferns have no flowers or seeds. They make spores, often under their fronds.',
      },
      source: 'https://en.wikipedia.org/wiki/Fern',
      type: 'single',
      options: [
        { vi: 'Hạt', en: 'Seeds' },
        { vi: 'Bào tử', en: 'Spores' },
        { vi: 'Quả', en: 'Fruit' },
        { vi: 'Phấn hoa', en: 'Pollen' },
      ],
      answer: 1,
    },
    {
      id: 'plants-007',
      grade: 11,
      difficulty: 1,
      q: {
        vi: 'Phần trắng trông như cánh hoa của lan ý thật ra là gì?',
        en: 'What is the white "petal" of a peace lily?',
      },
      explain: {
        vi: 'Đó là mo, một chiếc lá biến đổi. Các hoa thật rất nhỏ và mọc trên trục ở giữa.',
        en: 'It is a spathe, a modified leaf. The true flowers are tiny and grow on the central spike.',
      },
      source: 'https://en.wikipedia.org/wiki/Spathiphyllum',
      type: 'single',
      options: [
        { vi: 'Một cánh hoa', en: 'A petal' },
        { vi: 'Một quả non', en: 'A young fruit' },
        { vi: 'Một lá biến đổi', en: 'A modified leaf' },
        { vi: 'Một rễ khí', en: 'An aerial root' },
      ],
      answer: 2,
    },
    {
      id: 'plants-008',
      grade: 11,
      difficulty: 2,
      q: { vi: 'Điểm bù ánh sáng là gì?', en: 'What is the light compensation point?' },
      explain: {
        vi: 'Ở mức sáng này, lượng CO₂ lá lấy vào bằng lượng thải ra. Tối hơn nữa thì lá bị lỗ.',
        en: 'At this light level, a leaf takes in as much CO₂ as it releases. In dimmer light it runs at a loss.',
      },
      source: 'https://en.wikipedia.org/wiki/Compensation_point',
      type: 'single',
      options: [
        { vi: 'Mức sáng làm lá cháy', en: 'The light level that burns leaves' },
        { vi: 'Mức sáng lớn nhất trong ngày', en: 'The brightest light of the day' },
        { vi: 'Mức sáng để hoa nở', en: 'The light level that opens flowers' },
        { vi: 'Mức sáng khi CO₂ vào bằng CO₂ ra', en: 'The level where CO₂ in equals CO₂ out' },
      ],
      answer: 3,
    },
    {
      id: 'plants-009',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Lá đã bão hoà ánh sáng. Tăng ánh sáng gấp đôi thì sao?',
        en: 'A leaf is light-saturated. What happens if you double the light?',
      },
      explain: {
        vi: 'Ánh sáng không còn là chỗ nghẽn. Yếu tố khác, như CO₂ và hoạt động của Rubisco, đang giới hạn lá.',
        en: 'Light is no longer the bottleneck. Something else, such as CO₂ and Rubisco activity, is limiting the leaf.',
      },
      source: 'https://en.wikipedia.org/wiki/Photosynthesis',
      type: 'single',
      options: [
        { vi: 'Quang hợp gần như không tăng', en: 'Photosynthesis barely rises' },
        { vi: 'Quang hợp tăng gấp đôi', en: 'Photosynthesis doubles' },
        { vi: 'Cây ngừng hô hấp', en: 'The plant stops respiring' },
        { vi: 'Lá mất hết diệp lục', en: 'The leaf loses all its chlorophyll' },
      ],
      answer: 0,
    },
    {
      id: 'plants-010',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Vì sao cây CAM thường mở khí khổng vào ban đêm?',
        en: 'Why do CAM plants usually open their stomata at night?',
      },
      explain: {
        vi: 'Ban đêm thường mát và ẩm hơn, nên lấy CO₂ lúc này giúp cây mất ít nước hơn.',
        en: 'Nights are usually cooler and more humid, so taking in CO₂ then costs less water.',
      },
      source: 'https://en.wikipedia.org/wiki/Crassulacean_acid_metabolism',
      type: 'single',
      options: [
        { vi: 'Để hấp thụ ánh trăng', en: 'To absorb moonlight' },
        { vi: 'Để giảm mất nước', en: 'To lose less water' },
        { vi: 'Để thải hết diệp lục', en: 'To get rid of chlorophyll' },
        { vi: 'Để hút khí nitơ', en: 'To take in nitrogen gas' },
      ],
      answer: 1,
    },
    {
      id: 'plants-011',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Ánh lam ở thu hải đường công chủ yếu đến từ đâu?',
        en: 'Where does the blue sheen of the peacock begonia mainly come from?',
      },
      explain: {
        vi: 'Các lớp mỏng trong lục lạp biến đổi (iridoplast) phản xạ mạnh ánh sáng lam. Đây là màu cấu trúc.',
        en: 'Thin layers inside modified chloroplasts (iridoplasts) strongly reflect blue light. This is structural colour.',
      },
      source: 'https://bristol.ac.uk/news/2016/october/begonia.html',
      type: 'single',
      options: [
        { vi: 'Sắc tố màu lam', en: 'A blue pigment' },
        { vi: 'Nước đọng trên lá', en: 'Water on the leaf' },
        { vi: 'Cấu trúc lớp trong lục lạp', en: 'Layered structures in chloroplasts' },
        { vi: 'Bụi khoáng', en: 'Mineral dust' },
      ],
      answer: 2,
    },
    {
      id: 'plants-012',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Thân dài, mảnh và lá thưa thường là dấu hiệu của gì?',
        en: 'Long thin stems with widely spaced leaves usually point to what?',
      },
      explain: {
        vi: 'Khi thiếu sáng, cây vươn dài để tìm ánh sáng. Cao nhanh không có nghĩa là khoẻ.',
        en: 'In dim light, a plant stretches towards the light. Growing tall quickly does not mean it is healthy.',
      },
      source: 'https://en.wikipedia.org/wiki/Etiolation',
      type: 'single',
      options: [
        { vi: 'Quá nhiều CO₂', en: 'Too much CO₂' },
        { vi: 'Không khí quá ẩm', en: 'Air that is too humid' },
        { vi: 'Chậu quá nặng', en: 'A pot that is too heavy' },
        { vi: 'Thiếu ánh sáng', en: 'Too little light' },
      ],
      answer: 3,
    },
    {
      id: 'plants-013',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Thân cây cong về phía cửa sổ là hiện tượng gì?',
        en: 'What is it called when a stem bends towards a window?',
      },
      explain: {
        vi: 'Đó là tính hướng sáng: phía khuất sáng dài ra nhanh hơn nên thân cong về phía sáng.',
        en: 'This is phototropism: the shaded side grows longer, bending the stem towards the light.',
      },
      source: 'https://en.wikipedia.org/wiki/Phototropism',
      type: 'single',
      options: [
        { vi: 'Tính hướng sáng', en: 'Phototropism' },
        { vi: 'Hô hấp sáng', en: 'Photorespiration' },
        { vi: 'Thụ phấn', en: 'Pollination' },
        { vi: 'Thoát hơi nước', en: 'Transpiration' },
      ],
      answer: 0,
    },
    {
      id: 'plants-014',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Vì sao lót sỏi dưới đáy chậu không giúp đất thoát nước tốt hơn?',
        en: 'Why does gravel at the bottom of a pot not improve drainage?',
      },
      explain: {
        vi: 'Nước khó đi từ đất mịn xuống sỏi thô cho tới khi đất phía trên gần bão hoà.',
        en: 'Water does not move easily from fine soil into coarse gravel until the soil above is almost saturated.',
      },
      source:
        'https://wpcdn.web.wsu.edu/wp-puyallup/uploads/sites/403/2015/03/container-drainage.pdf',
      type: 'single',
      options: [
        { vi: 'Sỏi hút hết nước', en: 'Gravel soaks up all the water' },
        {
          vi: 'Nước đọng lại trong lớp đất mịn phía trên',
          en: 'Water stays in the fine soil above',
        },
        { vi: 'Sỏi làm nước bay hơi ngay', en: 'Gravel makes water evaporate at once' },
        { vi: 'Sỏi làm rễ ngừng hô hấp ngay', en: 'Gravel stops root respiration at once' },
      ],
      answer: 1,
    },
    {
      id: 'plants-015',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Nước đọng trên thành bình kín chủ yếu đến từ đâu?',
        en: 'Where does the water on the glass of a closed terrarium mainly come from?',
      },
      explain: {
        vi: 'Nước bay hơi từ đất và thoát ra từ lá, rồi đọng lại trên mặt kính mát hơn.',
        en: 'Water evaporates from the soil and leaves, then condenses on the cooler glass.',
      },
      source: 'https://en.wikipedia.org/wiki/Terrarium',
      type: 'single',
      options: [
        { vi: 'Nước thấm xuyên qua kính', en: 'Water seeping through the glass' },
        { vi: 'Phản ứng của kính với oxy', en: 'The glass reacting with oxygen' },
        { vi: 'Hơi nước từ đất và lá', en: 'Water vapour from soil and leaves' },
        { vi: 'Đường trên mặt lá', en: 'Sugar on the leaves' },
      ],
      answer: 2,
    },
    {
      id: 'plants-016',
      grade: 11,
      difficulty: 3,
      q: {
        vi: 'Trong bình kín đủ sáng, CO₂ thường thay đổi thế nào trong một ngày đêm?',
        en: 'In a well-lit closed terrarium, how does CO₂ usually change over a day and night?',
      },
      explain: {
        vi: 'Khi sáng, quang hợp lấy CO₂. Khi tối, cây và vi sinh vật trong đất thải CO₂.',
        en: 'In the light, photosynthesis takes in CO₂. In the dark, plants and soil microbes release it.',
      },
      source: 'https://en.wikipedia.org/wiki/Photosynthesis',
      type: 'single',
      options: [
        { vi: 'Luôn tăng', en: 'It always rises' },
        { vi: 'Luôn bằng 0', en: 'It is always zero' },
        { vi: 'Tăng khi sáng, giảm khi tối', en: 'It rises in light and falls in darkness' },
        { vi: 'Giảm khi sáng, tăng khi tối', en: 'It falls in light and rises in darkness' },
      ],
      answer: 3,
    },
    {
      id: 'plants-017',
      grade: 11,
      difficulty: 3,
      q: {
        vi: 'Trời nóng ảnh hưởng tới hô hấp sáng ở cây C3 thế nào?',
        en: 'How does heat affect photorespiration in C3 plants?',
      },
      explain: {
        vi: 'Khi nóng, Rubisco gắn oxy nhiều hơn so với CO₂, nên hô hấp sáng thường tăng.',
        en: 'In heat, Rubisco binds more oxygen relative to CO₂, so photorespiration usually increases.',
      },
      source: 'https://en.wikipedia.org/wiki/Photorespiration',
      type: 'single',
      options: [
        { vi: 'Thường làm tăng', en: 'It usually increases it' },
        { vi: 'Luôn làm nó dừng hẳn', en: 'It always stops it' },
        { vi: 'Biến nó thành quang hợp C4', en: 'It turns it into C4 photosynthesis' },
        { vi: 'Không có ảnh hưởng', en: 'It has no effect' },
      ],
      answer: 0,
    },
    {
      id: 'plants-018',
      grade: 11,
      difficulty: 3,
      q: {
        vi: 'Mảng bạc ở lá thu hải đường trong nghiên cứu của Sheue và cộng sự chủ yếu do đâu?',
        en: 'In the study by Sheue et al., what mainly causes the pale areas on begonia leaves?',
      },
      explain: {
        vi: 'Khoảng khí bên trong lá làm ánh sáng phản xạ. Các vùng này vẫn quang hợp được.',
        en: 'Air spaces inside the leaf reflect light. These areas can still photosynthesise.',
      },
      source: 'https://pubmed.ncbi.nlm.nih.gov/22362664/',
      type: 'single',
      options: [
        { vi: 'Một lớp kim loại bạc', en: 'A layer of silver metal' },
        { vi: 'Khoảng khí bên trong lá', en: 'Air spaces inside the leaf' },
        { vi: 'Lá mất hết diệp lục', en: 'A complete loss of chlorophyll' },
        { vi: 'Tinh thể đường trên lá', en: 'Sugar crystals on the leaf' },
      ],
      answer: 1,
    },
    {
      id: 'plants-019',
      grade: 11,
      difficulty: 3,
      q: {
        vi: 'Những điều nào có thể làm cây rũ xuống?',
        en: 'Which of these can make a plant droop?',
      },
      explain: {
        vi: 'Đất quá khô làm cây thiếu nước. Đất úng lâu có thể làm hỏng rễ, khiến rễ không hút đủ nước.',
        en: 'Dry soil leaves a plant short of water. Long-term waterlogging can damage roots so they cannot take up enough.',
      },
      source:
        'https://extension.umd.edu/resources/yard-garden/indoor-plants/indoor-plant-problems-nonliving',
      type: 'multi',
      options: [
        { vi: 'Đất quá khô', en: 'Very dry soil' },
        { vi: 'Rễ thối do úng', en: 'Root rot from waterlogging' },
        { vi: 'Có bào tử dưới lá dương xỉ', en: 'Spores under fern fronds' },
        { vi: 'Lá có diệp lục', en: 'Leaves containing chlorophyll' },
      ],
      answer: [0, 1],
    },
    {
      id: 'plants-020',
      grade: 11,
      difficulty: 3,
      q: {
        vi: 'Những câu nào đúng về lá đỏ hoặc tím nhờ anthocyanin?',
        en: 'Which statements are true of leaves coloured red or purple by anthocyanin?',
      },
      explain: {
        vi: 'Anthocyanin hấp thụ nhiều ánh sáng lục. Nhiều lá đỏ hoặc tím vẫn có diệp lục và quang hợp.',
        en: 'Anthocyanin absorbs much of the green light. Many red or purple leaves still contain chlorophyll and photosynthesise.',
      },
      source: 'https://en.wikipedia.org/wiki/Anthocyanin',
      type: 'multi',
      options: [
        { vi: 'Không lá nào có diệp lục', en: 'None contain chlorophyll' },
        { vi: 'Nhiều lá vẫn quang hợp', en: 'Many still photosynthesise' },
        {
          vi: 'Anthocyanin hấp thụ nhiều ánh sáng lục',
          en: 'Anthocyanin absorbs much green light',
        },
        { vi: 'Chúng không cần ánh sáng', en: 'They need no light' },
      ],
      answer: [1, 2],
    },
  ],
});

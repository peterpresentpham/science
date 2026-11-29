import { defineQuiz } from '../../src/quiz.ts';

/** Hệ miễn dịch (Sinh học 11, GDPT 2018); khớp nội dung các trang /biology/immunity. */
export default defineQuiz({
  id: 'immunity',
  domain: 'biology',
  title: {
    vi: 'Hệ miễn dịch',
    en: 'The immune system',
  },
  questions: [
    {
      id: 'immunity-001',
      grade: 11,
      difficulty: 1,
      q: {
        vi: 'Khi bị một vết xước nhiễm khuẩn, loại bạch cầu nào tới nhiều nhất và sớm nhất?',
        en: 'After an infected scratch, which white blood cell arrives first and in the largest numbers?',
      },
      explain: {
        vi: 'Bạch cầu trung tính chiếm phần lớn bạch cầu trong máu và theo tín hiệu viêm tới vết thương chỉ sau vài giờ. Tương bào và tế bào nhớ thuộc lớp thích nghi, đến muộn hơn nhiều ngày.',
        en: 'Neutrophils are the most common white cells in blood and follow inflammatory signals to a wound within hours. Plasma cells and memory cells belong to the adaptive layer and come days later.',
      },
      source: 'https://openstax.org/books/biology-2e/pages/42-introduction',
      type: 'single',
      options: [
        { vi: 'Hồng cầu', en: 'Red blood cells' },
        { vi: 'Bạch cầu trung tính', en: 'Neutrophils' },
        { vi: 'Tương bào', en: 'Plasma cells' },
        { vi: 'Tế bào B nhớ', en: 'Memory B cells' },
      ],
      answer: 1,
    },
    {
      id: 'immunity-002',
      grade: 11,
      difficulty: 1,
      q: {
        vi: 'Kháng thể do tế bào nào tiết ra?',
        en: 'Which cells release antibodies?',
      },
      explain: {
        vi: 'Tế bào B khi được hoạt hoá biệt hoá thành tương bào, mỗi tương bào tiết ra hàng nghìn phân tử kháng thể mỗi giây.',
        en: 'Activated B cells turn into plasma cells, and each plasma cell releases thousands of antibody molecules per second.',
      },
      source: 'https://openstax.org/books/biology-2e/pages/42-introduction',
      type: 'single',
      options: [
        { vi: 'Tế bào T độc', en: 'Killer T cells' },
        { vi: 'Tiểu cầu', en: 'Platelets' },
        { vi: 'Tương bào', en: 'Plasma cells' },
        { vi: 'Bạch cầu trung tính', en: 'Neutrophils' },
      ],
      answer: 2,
    },
    {
      id: 'immunity-003',
      grade: 11,
      difficulty: 1,
      q: {
        vi: 'Vaccine bảo vệ cơ thể bằng cách nào?',
        en: 'How does a vaccine protect the body?',
      },
      explain: {
        vi: 'Vaccine mang kháng nguyên của mầm bệnh (đã làm yếu, bất hoạt hoặc chỉ một phần) nên cơ thể tạo được tế bào nhớ mà không phải mắc bệnh. Lần gặp mầm bệnh thật, phản ứng nhanh và mạnh hơn nhiều.',
        en: 'A vaccine carries antigens from a germ (weakened, inactivated or just a piece), so the body forms memory cells without getting sick. When the real germ arrives, the response is much faster and stronger.',
      },
      source:
        'https://www.who.int/news-room/questions-and-answers/item/vaccines-and-immunization-what-is-vaccination',
      type: 'single',
      options: [
        { vi: 'Diệt trực tiếp vi khuẩn trong máu', en: 'It kills bacteria in the blood directly' },
        { vi: 'Bổ sung kháng thể dùng được suốt đời', en: 'It adds antibodies that last for life' },
        { vi: 'Tăng số hồng cầu', en: 'It raises the red blood cell count' },
        {
          vi: 'Cho hệ miễn dịch làm quen với kháng nguyên để tạo tế bào nhớ',
          en: 'It lets the immune system meet an antigen and form memory cells',
        },
      ],
      answer: 3,
    },
    {
      id: 'immunity-004',
      grade: 11,
      difficulty: 1,
      q: {
        vi: 'Kháng sinh có tác dụng với bệnh nào sau đây?',
        en: 'Antibiotics work against which of these illnesses?',
      },
      explain: {
        vi: 'Kháng sinh diệt vi khuẩn. Viêm họng do liên cầu là nhiễm vi khuẩn; cảm lạnh, cúm và thuỷ đậu đều do virus nên kháng sinh không giúp gì.',
        en: 'Antibiotics kill bacteria. Strep throat is a bacterial infection; colds, flu and chickenpox are caused by viruses, so antibiotics do not help.',
      },
      source: 'https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance',
      type: 'single',
      options: [
        { vi: 'Viêm họng do liên cầu khuẩn', en: 'Strep throat' },
        { vi: 'Cảm lạnh', en: 'The common cold' },
        { vi: 'Cúm', en: 'Flu' },
        { vi: 'Thuỷ đậu', en: 'Chickenpox' },
      ],
      answer: 0,
    },
    {
      id: 'immunity-005',
      grade: 11,
      difficulty: 1,
      q: {
        vi: 'Tế bào T trưởng thành ở cơ quan nào?',
        en: 'In which organ do T cells mature?',
      },
      explain: {
        vi: 'Tế bào T sinh ra ở tuỷ xương nhưng trưởng thành ở tuyến ức (thymus, nên mới có chữ T). Ở đó, tế bào có thể tấn công cơ thể bị loại bỏ.',
        en: 'T cells are born in the bone marrow but mature in the thymus (hence the T). There, cells that could attack the body are removed.',
      },
      source: 'https://openstax.org/books/biology-2e/pages/42-introduction',
      type: 'single',
      options: [
        { vi: 'Tuyến giáp', en: 'The thyroid' },
        { vi: 'Tuyến ức', en: 'The thymus' },
        { vi: 'Lách', en: 'The spleen' },
        { vi: 'Gan', en: 'The liver' },
      ],
      answer: 1,
    },
    {
      id: 'immunity-006',
      grade: 11,
      difficulty: 1,
      q: {
        vi: 'Người nhóm máu nào nhận được hồng cầu của mọi nhóm ABO và Rh?',
        en: 'Which blood type can receive red cells from every ABO and Rh type?',
      },
      explain: {
        vi: 'Hồng cầu AB+ đã mang cả A, B và Rh, nên huyết tương không có kháng thể chống lại kháng nguyên nào trong ba thứ đó. O− thì ngược lại: cho được mọi người.',
        en: 'AB+ red cells already carry A, B and Rh, so the plasma has no antibodies against any of them. O− is the opposite: it can be given to anyone.',
      },
      source: 'https://en.wikipedia.org/wiki/Blood_type',
      type: 'single',
      options: [
        { vi: 'A+', en: 'A+' },
        { vi: 'B−', en: 'B−' },
        { vi: 'AB+', en: 'AB+' },
        { vi: 'O−', en: 'O−' },
      ],
      answer: 2,
    },
    {
      id: 'immunity-007',
      grade: 11,
      difficulty: 1,
      q: {
        vi: 'Dị ứng phấn hoa là do đâu?',
        en: 'What causes a pollen allergy?',
      },
      explain: {
        vi: 'Phấn hoa vô hại. Ở người dị ứng, tế bào B tạo IgE chống phấn hoa; IgE gắn lên tế bào mast, và lần sau gặp phấn hoa, tế bào mast xả histamine gây hắt hơi, ngứa mắt.',
        en: 'Pollen is harmless. In allergic people, B cells make IgE against it; the IgE sits on mast cells, and the next time pollen arrives the mast cells release histamine, causing sneezing and itchy eyes.',
      },
      source: 'https://en.wikipedia.org/wiki/Allergy',
      type: 'single',
      options: [
        { vi: 'Hệ miễn dịch quá yếu', en: 'The immune system is too weak' },
        { vi: 'Phấn hoa làm tổn thương niêm mạc mũi', en: 'Pollen damages the lining of the nose' },
        { vi: 'Một loại virus theo phấn hoa', en: 'A virus carried by pollen' },
        {
          vi: 'Hệ miễn dịch phản ứng quá mức với thứ vô hại',
          en: 'The immune system overreacts to something harmless',
        },
      ],
      answer: 3,
    },
    {
      id: 'immunity-008',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Vì sao lần thứ hai nhiễm cùng một mầm bệnh thường nhẹ hơn hẳn?',
        en: 'Why is a second infection by the same germ usually much milder?',
      },
      explain: {
        vi: 'Lần đầu, lớp thích nghi cần khoảng một tuần để tìm và nhân dòng tế bào khớp. Lần sau, tế bào nhớ có sẵn nên kháng thể tăng trong vài ngày, thường trước khi kịp có triệu chứng.',
        en: 'The first time, the adaptive layer needs about a week to find and expand matching cells. The next time, memory cells are already there, so antibodies rise within days, often before symptoms appear.',
      },
      source: 'https://openstax.org/books/biology-2e/pages/42-introduction',
      type: 'single',
      options: [
        {
          vi: 'Tế bào nhớ phản ứng nhanh và mạnh hơn lần đầu',
          en: 'Memory cells respond faster and harder than the first time',
        },
        { vi: 'Mầm bệnh đã yếu đi', en: 'The germ has become weaker' },
        {
          vi: 'Kháng thể từ lần đầu giữ nguyên số lượng mãi mãi',
          en: 'Antibodies from the first time stay at full level forever',
        },
        {
          vi: 'Da dày hơn sau lần nhiễm đầu',
          en: 'The skin gets thicker after the first infection',
        },
      ],
      answer: 0,
    },
    {
      id: 'immunity-009',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'HIV tấn công chủ yếu loại tế bào nào?',
        en: 'Which cells does HIV mainly attack?',
      },
      explain: {
        vi: 'HIV bám vào phân tử CD4 trên tế bào T hỗ trợ. Mất dần tế bào chỉ huy này, cả tế bào B lẫn T độc đều yếu đi; dưới 200 tế bào CD4/µL máu là AIDS.',
        en: 'HIV latches onto the CD4 molecule on helper T cells. As these commanders are lost, both B cells and killer T cells weaken; below 200 CD4 cells per µL of blood is AIDS.',
      },
      source: 'https://www.who.int/news-room/fact-sheets/detail/hiv-aids',
      type: 'single',
      options: [
        { vi: 'Tế bào mast', en: 'Mast cells' },
        { vi: 'Tế bào T hỗ trợ (CD4)', en: 'Helper T cells (CD4)' },
        { vi: 'Hồng cầu', en: 'Red blood cells' },
        { vi: 'Bạch cầu trung tính', en: 'Neutrophils' },
      ],
      answer: 1,
    },
    {
      id: 'immunity-010',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Một bệnh có R0 = 4. Cần khoảng bao nhiêu phần cộng đồng miễn dịch để dịch không lan?',
        en: 'A disease has R0 = 4. Roughly what share of the community must be immune to stop it spreading?',
      },
      explain: {
        vi: 'Ngưỡng miễn dịch cộng đồng là 1 − 1/R0 = 1 − 1/4 = 75%. Khi đó mỗi người bệnh chỉ còn lây được cho trung bình 4 × 0,25 = 1 người.',
        en: 'The herd immunity threshold is 1 − 1/R0 = 1 − 1/4 = 75%. Each sick person can then infect on average only 4 × 0.25 = 1 person.',
      },
      source: 'https://en.wikipedia.org/wiki/Herd_immunity',
      type: 'single',
      options: [
        { vi: '40%', en: '40%' },
        { vi: '100%', en: '100%' },
        { vi: '75%', en: '75%' },
        { vi: '25%', en: '25%' },
      ],
      answer: 2,
    },
    {
      id: 'immunity-011',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Một phân tử kháng thể IgG gồm những gì?',
        en: 'What is an IgG antibody molecule made of?',
      },
      explain: {
        vi: 'IgG hình chữ Y: hai chuỗi nặng giống nhau, hai chuỗi nhẹ giống nhau, nối bằng cầu disulfide. Hai đầu cánh là hai vị trí gắn kháng nguyên. Năm đơn vị là IgM.',
        en: 'IgG is Y-shaped: two identical heavy chains and two identical light chains joined by disulfide bridges. The arm tips are the two antigen-binding sites. Five units is IgM.',
      },
      source: 'https://www.rcsb.org/structure/1HZH',
      type: 'single',
      options: [
        { vi: 'Một chuỗi nặng và một chuỗi nhẹ', en: 'One heavy chain and one light chain' },
        { vi: 'Bốn chuỗi nặng', en: 'Four heavy chains' },
        { vi: 'Năm đơn vị hình chữ Y', en: 'Five Y-shaped units' },
        { vi: 'Hai chuỗi nặng và hai chuỗi nhẹ', en: 'Two heavy chains and two light chains' },
      ],
      answer: 3,
    },
    {
      id: 'immunity-012',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Trong lần nhiễm đầu tiên, loại kháng thể nào xuất hiện sớm nhất?',
        en: 'In a first infection, which antibody class appears first?',
      },
      explain: {
        vi: 'IgM xuất hiện đầu tiên, sau đó tế bào B chuyển sang tạo IgG bám chắc hơn và tồn tại lâu hơn. Vì vậy xét nghiệm thấy IgM thường gợi ý nhiễm mới.',
        en: 'IgM comes first; B cells then switch to making IgG, which binds tighter and lasts longer. That is why a positive IgM test usually points to a recent infection.',
      },
      source: 'https://openstax.org/books/biology-2e/pages/42-introduction',
      type: 'single',
      options: [
        { vi: 'IgM', en: 'IgM' },
        { vi: 'IgG', en: 'IgG' },
        { vi: 'IgE', en: 'IgE' },
        { vi: 'IgA', en: 'IgA' },
      ],
      answer: 0,
    },
    {
      id: 'immunity-013',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Đái tháo đường type 1 là loại bệnh gì?',
        en: 'What kind of disease is type 1 diabetes?',
      },
      explain: {
        vi: 'Tế bào T độc nhận nhầm tế bào beta ở tuỵ là kẻ lạ và phá huỷ chúng, nên cơ thể không còn insulin. Người bệnh cần tiêm insulin suốt đời.',
        en: "Killer T cells mistake the pancreas's beta cells for strangers and destroy them, so the body runs out of insulin. Patients need insulin for life.",
      },
      source: 'https://en.wikipedia.org/wiki/Type_1_diabetes',
      type: 'single',
      options: [
        { vi: 'Bệnh do ăn quá nhiều đường', en: 'A disease caused by eating too much sugar' },
        {
          vi: 'Bệnh tự miễn phá huỷ tế bào tiết insulin',
          en: 'An autoimmune disease that destroys insulin-making cells',
        },
        { vi: 'Dị ứng với đường', en: 'An allergy to sugar' },
        { vi: 'Suy giảm miễn dịch bẩm sinh', en: 'An inherited immunodeficiency' },
      ],
      answer: 1,
    },
    {
      id: 'immunity-014',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Những tế bào nào thuộc lớp miễn dịch bẩm sinh?',
        en: 'Which of these cells belong to the innate layer?',
      },
      explain: {
        vi: 'Bạch cầu trung tính, đại thực bào và tế bào NK phản ứng ngay với những dấu hiệu chung của mầm bệnh hoặc tế bào bất thường. Tế bào B và T thuộc lớp thích nghi, nhận ra từng kháng nguyên cụ thể.',
        en: 'Neutrophils, macrophages and NK cells react right away to general signs of germs or abnormal cells. B and T cells belong to the adaptive layer and recognise specific antigens.',
      },
      source: 'https://openstax.org/books/biology-2e/pages/42-introduction',
      type: 'multi',
      options: [
        { vi: 'Tế bào B', en: 'B cells' },
        { vi: 'Tế bào T độc', en: 'Killer T cells' },
        { vi: 'Bạch cầu trung tính', en: 'Neutrophils' },
        { vi: 'Đại thực bào', en: 'Macrophages' },
        { vi: 'Tế bào NK', en: 'NK cells' },
      ],
      answer: [2, 3, 4],
    },
    {
      id: 'immunity-015',
      grade: 11,
      difficulty: 2,
      q: {
        vi: 'Những gì thuộc hàng rào đầu tiên của cơ thể?',
        en: "Which of these are part of the body's first barrier?",
      },
      explain: {
        vi: 'Da, chất nhầy và axit dạ dày ngăn mầm bệnh trước khi chúng vào được mô. Kháng thể và tế bào nhớ là vũ khí của lớp thích nghi, phía sau hàng rào.',
        en: 'Skin, mucus and stomach acid stop germs before they reach the tissues. Antibodies and memory cells are weapons of the adaptive layer, behind the barrier.',
      },
      source: 'https://openstax.org/books/biology-2e/pages/42-introduction',
      type: 'multi',
      options: [
        { vi: 'Da', en: 'Skin' },
        { vi: 'Chất nhầy ở đường thở', en: 'Mucus in the airways' },
        { vi: 'Axit dạ dày', en: 'Stomach acid' },
        { vi: 'Kháng thể IgG', en: 'IgG antibodies' },
        { vi: 'Tế bào T nhớ', en: 'Memory T cells' },
      ],
      answer: [0, 1, 2],
    },
    {
      id: 'immunity-016',
      grade: 11,
      difficulty: 3,
      q: {
        vi: 'Một người nhóm O+ cần truyền hồng cầu. Nhóm người cho nào an toàn?',
        en: 'A person with type O+ needs a red cell transfusion. Which donors are safe?',
      },
      explain: {
        vi: 'Huyết tương người nhóm O có kháng thể chống cả A và B, nên chỉ nhận được hồng cầu nhóm O. Người Rh dương nhận được cả hồng cầu Rh dương lẫn Rh âm.',
        en: 'Type O plasma has antibodies against both A and B, so it can only take type O red cells. An Rh-positive person can take both Rh-positive and Rh-negative red cells.',
      },
      source: 'https://en.wikipedia.org/wiki/Blood_type',
      type: 'single',
      options: [
        { vi: 'Chỉ O+ và O−', en: 'Only O+ and O−' },
        { vi: 'A+ và O+', en: 'A+ and O+' },
        { vi: 'Mọi nhóm Rh dương', en: 'Any Rh-positive type' },
        { vi: 'Chỉ AB+', en: 'Only AB+' },
      ],
      answer: 0,
    },
    {
      id: 'immunity-017',
      grade: 11,
      difficulty: 3,
      q: {
        vi: 'Cơ thể chỉ có vài trăm đoạn gen V, D, J. Làm sao tạo ra hàng tỉ loại kháng thể khác nhau?',
        en: 'The body has only a few hundred V, D and J gene segments. How does it make billions of different antibodies?',
      },
      explain: {
        vi: 'Chọn một V, một D, một J cho chuỗi nặng và một V, một J cho chuỗi nhẹ đã cho hàng triệu tổ hợp; chỗ nối thêm bớt nucleotide ngẫu nhiên đẩy con số lên hơn 10¹¹. Tonegawa nhận giải Nobel 1987 cho phát hiện này.',
        en: 'Picking one V, D and J for the heavy chain and one V and J for the light chain already gives millions of combinations; random nucleotides at the joints push it past 10¹¹. Tonegawa won the 1987 Nobel Prize for this.',
      },
      source: 'https://www.nobelprize.org/prizes/medicine/1987/summary/',
      type: 'single',
      options: [
        { vi: 'Hồng cầu đột biến thành kháng thể', en: 'Red cells mutate into antibodies' },
        {
          vi: 'Mỗi tế bào B ghép ngẫu nhiên một tổ hợp đoạn gen, thêm nucleotide ở chỗ nối',
          en: 'Each B cell joins a random combination of segments, adding nucleotides at the joints',
        },
        { vi: 'Mỗi loại kháng thể có một gen riêng', en: 'Each antibody has its own gene' },
        {
          vi: 'Kháng thể học hình dạng từ mầm bệnh',
          en: 'Antibodies copy their shape from the germ',
        },
      ],
      answer: 1,
    },
    {
      id: 'immunity-018',
      grade: 11,
      difficulty: 3,
      q: {
        vi: 'Sởi có R0 khoảng 15. Cần khoảng bao nhiêu phần cộng đồng miễn dịch?',
        en: 'Measles has an R0 of about 15. Roughly what share of the community must be immune?',
      },
      explain: {
        vi: '1 − 1/15 ≈ 0,93. Vì vaccine không hiệu quả 100% và cộng đồng không trộn đều, mục tiêu thực tế với sởi là khoảng 95% trẻ được tiêm đủ hai liều.',
        en: '1 − 1/15 ≈ 0.93. Because vaccines are not 100% effective and communities do not mix evenly, the practical goal for measles is about 95% of children getting both doses.',
      },
      source: 'https://doi.org/10.1016/S1473-3099(17)30307-9',
      type: 'single',
      options: [
        { vi: 'Khoảng 75%', en: 'About 75%' },
        { vi: 'Khoảng 15%', en: 'About 15%' },
        { vi: 'Khoảng 93%', en: 'About 93%' },
        { vi: 'Khoảng 50%', en: 'About 50%' },
      ],
      answer: 2,
    },
    {
      id: 'immunity-019',
      grade: 11,
      difficulty: 3,
      q: {
        vi: 'Vì sao người nhóm O có sẵn kháng thể chống A và B dù chưa từng được truyền máu?',
        en: 'Why do type O people already have antibodies against A and B even without a past transfusion?',
      },
      explain: {
        vi: 'Nhiều vi khuẩn đường ruột mang đường giống kháng nguyên A và B. Hệ miễn dịch tạo kháng thể chống lại những đường không có trên hồng cầu của mình, nên người nhóm O có cả hai loại.',
        en: 'Many gut bacteria carry sugars similar to the A and B antigens. The immune system makes antibodies against whichever sugars are missing from its own red cells, so type O people have both.',
      },
      source: 'https://en.wikipedia.org/wiki/ABO_blood_group_system',
      type: 'single',
      options: [
        {
          vi: 'Mẹ truyền sang và giữ suốt đời',
          en: 'The mother passes them on and they last for life',
        },
        { vi: 'Do tiêm vaccine', en: 'They come from vaccines' },
        {
          vi: 'Kháng thể chỉ có sau lần truyền máu đầu tiên',
          en: 'The antibodies only appear after a first transfusion',
        },
        {
          vi: 'Từ nhỏ đã gặp kháng nguyên giống A, B trên vi khuẩn đường ruột',
          en: 'Since infancy they have met A- and B-like antigens on gut bacteria',
        },
      ],
      answer: 3,
    },
    {
      id: 'immunity-020',
      grade: 11,
      difficulty: 3,
      q: {
        vi: 'Thuyết chọn lọc dòng (Burnet, 1957) nói gì?',
        en: 'What does the clonal selection theory (Burnet, 1957) say?',
      },
      explain: {
        vi: 'Mỗi tế bào B mang một loại thụ thể từ trước khi gặp mầm bệnh. Kháng nguyên chỉ chọn những tế bào khớp; chúng nhân thành dòng gồm tương bào tiết kháng thể và tế bào nhớ.',
        en: 'Each B cell carries one kind of receptor before ever meeting a germ. The antigen only selects the matching cells, which multiply into a clone of antibody-making plasma cells and memory cells.',
      },
      source: 'https://en.wikipedia.org/wiki/Clonal_selection',
      type: 'single',
      options: [
        {
          vi: 'Kháng nguyên chọn vài tế bào B có sẵn thụ thể khớp, rồi chúng nhân lên',
          en: 'An antigen selects a few B cells that already have a matching receptor, which then multiply',
        },
        {
          vi: 'Tế bào B uốn thụ thể cho vừa với kháng nguyên',
          en: 'B cells bend their receptors to fit the antigen',
        },
        {
          vi: 'Mọi tế bào B cùng nhân lên khi có kháng nguyên',
          en: 'Every B cell multiplies when an antigen appears',
        },
        { vi: 'Kháng nguyên biến thành kháng thể', en: 'The antigen turns into an antibody' },
      ],
      answer: 0,
    },
    {
      id: 'immunity-021',
      grade: 11,
      difficulty: 3,
      q: {
        vi: 'Những câu nào đúng về thuốc kháng virus (ART) cho người nhiễm HIV?',
        en: 'Which statements about antiretroviral therapy (ART) for HIV are true?',
      },
      explain: {
        vi: 'ART kìm virus nhân lên nên tế bào CD4 hồi lại, nhưng HIV vẫn ẩn trong một số tế bào nên phải dùng suốt đời. Kháng sinh chỉ diệt vi khuẩn, không tác dụng với virus.',
        en: 'ART stops the virus from multiplying so CD4 cells recover, but HIV hides in some cells, so treatment is lifelong. Antibiotics only kill bacteria and do nothing against viruses.',
      },
      source: 'https://www.who.int/news-room/fact-sheets/detail/hiv-aids',
      type: 'multi',
      options: [
        {
          vi: 'Khi virus không phát hiện được thì không lây qua quan hệ tình dục',
          en: 'When the virus is undetectable, it is not passed on through sex',
        },
        {
          vi: 'Loại hết HIV khỏi cơ thể sau vài tuần',
          en: 'It clears HIV from the body within weeks',
        },
        { vi: 'Là một loại kháng sinh', en: 'It is a kind of antibiotic' },
        { vi: 'Giúp số tế bào CD4 hồi phục', en: 'It lets the CD4 count recover' },
        { vi: 'Phải dùng lâu dài', en: 'It must be taken long term' },
      ],
      answer: [0, 3, 4],
    },
  ],
});

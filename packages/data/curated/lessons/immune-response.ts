import { defineLesson } from '../../src/lesson.ts';

/** Bài mở rộng, không thuộc SGK. AI soạn nháp, chờ duyệt. */
export default defineLesson({
  id: 'immune-response',
  order: 1,
  title: {
    vi: 'Cơ thể phản ứng với mầm bệnh thế nào?',
    en: 'How does your body respond to a germ?',
  },
  goals: [
    {
      vi: 'Phân biệt hàng rào, miễn dịch bẩm sinh và miễn dịch thu được.',
      en: 'Tell barriers, innate immunity and adaptive immunity apart.',
    },
    {
      vi: 'Kể được vai trò của vài loại bạch cầu.',
      en: 'Describe the jobs of several white blood cells.',
    },
    {
      vi: 'Giải thích vì sao đáp ứng đặc hiệu cần thời gian.',
      en: 'Explain why a specific response takes time.',
    },
  ],
  readingMinutes: 5,
  blocks: [
    {
      type: 'text',
      md: {
        vi: '## Ngăn mầm bệnh từ bên ngoài\nMột vết xước nhỏ có thể mở đường cho vi khuẩn. Trước đó, **các hàng rào** đã chặn phần lớn mầm bệnh: da ngăn chúng đi sâu vào mô, chất nhầy giữ chúng lại, còn acid trong dạ dày làm nhiều vi khuẩn khó sống. Những hàng rào này hoạt động mọi lúc và không cần nhận ra chính xác loại mầm bệnh nào đang tới.\nHàng rào không hoàn hảo. Khi da bị rách hoặc mầm bệnh vượt qua được lớp niêm mạc, các tế bào trong mô cần phát hiện điều bất thường và gọi thêm trợ giúp. Đó là lúc phần tiếp theo của hệ miễn dịch vào cuộc.',
        en: '## Stopping germs at the door\nEven a small scratch can let bacteria in. Before that, **barriers** block most germs: skin keeps them out of deeper tissue, mucus traps them, and stomach acid makes life difficult for many bacteria. These barriers work all the time and do not need to recognise exactly which germ has arrived.\nBarriers are not perfect. If skin breaks or a germ crosses a mucous lining, cells in the tissue must notice something is wrong and call for help. The next part of the immune system then joins in.',
      },
      source: 'https://en.wikipedia.org/wiki/Immune_system',
    },
    {
      type: 'text',
      md: {
        vi: '## Phản ứng nhanh: miễn dịch bẩm sinh\n**Miễn dịch bẩm sinh** nhận ra những đặc điểm chung ở nhiều mầm bệnh. Đại thực bào có thể nuốt vi khuẩn và phát tín hiệu. Mạch máu gần đó giãn ra và dễ thấm hơn, giúp bạch cầu cùng các protein đi vào mô. Vì vậy chỗ viêm thường đỏ, ấm, sưng và đau.\nBạch cầu trung tính thường tới sớm và đông ở vết thương nhiễm khuẩn. Chúng nuốt vi khuẩn và tiết các chất diệt khuẩn. Nhiều tế bào chết trong quá trình này và trở thành một phần của mủ. Viêm là một phản ứng bảo vệ, nhưng nếu quá mạnh hoặc kéo dài, nó cũng có thể làm hại mô của cơ thể.',
        en: '## A quick response: innate immunity\n**Innate immunity** recognises features shared by many germs. Macrophages can engulf bacteria and send signals. Nearby blood vessels widen and become leakier, letting white blood cells and proteins enter the tissue. This is why inflamed areas are often red, warm, swollen and sore.\nNeutrophils are often early and numerous at an infected wound. They engulf bacteria and release substances that kill them. Many die along the way and become part of pus. Inflammation protects us, but if it is too strong or lasts too long, it can also damage our own tissue.',
      },
      source: 'https://en.wikipedia.org/wiki/Immune_system',
    },
    {
      type: 'explore',
      page: '/biology/immunity',
      title: { vi: 'Theo dõi một vết xước', en: 'Follow an infected scratch' },
      md: {
        vi: 'Đi qua từng mốc thời gian và xem tế bào nào tham gia.',
        en: 'Step through the timeline and see which cells take part.',
      },
    },
    { type: 'quiz', ids: ['immunity-001', 'immunity-014'] },
    {
      type: 'text',
      md: {
        vi: '## Mang thông tin tới hạch bạch huyết\nTế bào tua lấy những mảnh của mầm bệnh rồi đi tới hạch bạch huyết. Ở đó, chúng trình diện các mảnh này cho **tế bào T**. Mỗi tế bào T mang một loại thụ thể riêng, nên chỉ một số rất ít nhận ra đúng mảnh đang được trình diện.\nKhi nhận đủ tín hiệu, những tế bào T phù hợp nhân lên. Tế bào T hỗ trợ phối hợp nhiều phần của đáp ứng. Tế bào T gây độc có thể tìm và diệt những tế bào bị virus nhiễm. Việc tìm đúng tế bào rồi nhân chúng lên cần vài ngày, nên đáp ứng thu được trong lần nhiễm đầu thường chậm hơn đáp ứng bẩm sinh.',
        en: '## Taking information to lymph nodes\nDendritic cells pick up pieces of a germ and travel to lymph nodes. There they present the pieces to **T cells**. Each T cell carries its own type of receptor, so only a very few recognise the piece on display.\nWith the right signals, the matching T cells multiply. Helper T cells coordinate many parts of the response. Cytotoxic T cells can find and kill cells infected by viruses. Finding and multiplying the right cells takes days, so the adaptive response to a first infection is usually slower than the innate one.',
      },
      source: 'https://en.wikipedia.org/wiki/Adaptive_immune_system',
    },
    {
      type: 'text',
      md: {
        vi: '## Kháng thể và phần còn lại của đội\nMột số **tế bào B** nhận ra mầm bệnh rồi biến đổi thành tương bào tiết kháng thể. Kháng thể có thể ngăn virus bám vào tế bào, đánh dấu vi khuẩn để tế bào khác nuốt, hoặc kích hoạt hệ bổ thể. Nhiều đáp ứng của tế bào B cần tế bào T hỗ trợ.\nMiễn dịch bẩm sinh và thu được không làm việc tách biệt. Miễn dịch bẩm sinh giúp khởi động đáp ứng thu được; ngược lại, kháng thể giúp các tế bào bẩm sinh tìm mục tiêu. Khi mầm bệnh giảm đi, phần lớn tế bào đã nhân lên sẽ chết, để lại một số tế bào nhớ. Nhờ chúng, lần gặp sau có thể diễn ra rất khác.',
        en: '## Antibodies and the rest of the team\nSome **B cells** recognise the germ and become plasma cells that release antibodies. Antibodies can stop viruses attaching to cells, tag bacteria for other cells to engulf, or activate the complement system. Many B-cell responses need help from T cells.\nInnate and adaptive immunity do not work in isolation. Innate immunity helps start the adaptive response, and antibodies help innate cells find their targets. As the germ disappears, most of the expanded cells die, leaving some memory cells behind. They can make the next encounter very different.',
      },
      source: 'https://en.wikipedia.org/wiki/Adaptive_immune_system',
    },
    { type: 'quiz', ids: ['immunity-002', 'immunity-005'] },
  ],
  sources: [
    'https://en.wikipedia.org/wiki/Immune_system',
    'https://en.wikipedia.org/wiki/Adaptive_immune_system',
  ],
  domain: 'biology',
});

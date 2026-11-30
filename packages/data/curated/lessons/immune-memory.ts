import { defineLesson } from '../../src/lesson.ts';

/** Bài mở rộng, không thuộc SGK. AI soạn nháp, chờ duyệt. */
export default defineLesson({
  id: 'immune-memory',
  order: 2,
  title: { vi: 'Trí nhớ miễn dịch và vaccine', en: 'Immune memory and vaccines' },
  goals: [
    {
      vi: 'So sánh đáp ứng ở lần gặp đầu và những lần sau.',
      en: 'Compare the response to a first and later encounter.',
    },
    {
      vi: 'Giải thích cách vaccine tạo trí nhớ miễn dịch.',
      en: 'Explain how vaccines create immune memory.',
    },
    {
      vi: 'Hiểu ý nghĩa và giới hạn của ngưỡng miễn dịch cộng đồng.',
      en: 'Understand what a herd-immunity threshold means, and its limits.',
    },
  ],
  readingMinutes: 5,
  blocks: [
    {
      type: 'text',
      md: {
        vi: '## Vì sao lần sau có thể nhẹ hơn?\nKhi gặp một mầm bệnh lần đầu, cơ thể phải tìm những tế bào B và T nhận ra nó rồi nhân chúng lên. Quá trình này cần thời gian. Sau khi khỏi bệnh, một số **tế bào nhớ** có thể tồn tại lâu dài. Một số tương bào sống lâu cũng có thể tiếp tục tạo kháng thể.\nNếu gặp lại mầm bệnh đó, cơ thể không phải bắt đầu từ đầu. Đã có nhiều tế bào phù hợp hơn và chúng phản ứng nhanh hơn. Kháng thể tạo ra ở lần sau cũng thường bám chặt hơn. Vì vậy người bệnh có thể nhẹ hơn hoặc không có triệu chứng. Mức bảo vệ và thời gian bảo vệ còn tuỳ mầm bệnh và từng người.',
        en: '## Why can the next time be milder?\nOn first meeting a germ, the body must find the B and T cells that recognise it, then multiply them. This takes time. After recovery, some **memory cells** can persist for a long time. Some long-lived plasma cells may also keep making antibodies.\nIf the same germ returns, the body is not starting from scratch. There are more matching cells, and they respond faster. Antibodies made the next time also often bind more tightly. Illness may therefore be milder, or there may be no symptoms. How strong the protection is and how long it lasts depend on the germ and the person.',
      },
      source: 'https://en.wikipedia.org/wiki/Immunological_memory',
    },
    {
      type: 'explore',
      page: '/biology/immunity/memory',
      title: { vi: 'So sánh lần một và lần hai', en: 'Compare first and second encounters' },
      md: {
        vi: 'Xem kháng thể và lượng mầm bệnh thay đổi theo thời gian.',
        en: 'See how antibodies and germ levels change over time.',
      },
    },
    { type: 'quiz', ids: ['immunity-008', 'immunity-012'] },
    {
      type: 'text',
      md: {
        vi: '## Vaccine cho cơ thể luyện tập\n**Vaccine** cho hệ miễn dịch làm quen với một phần của mầm bệnh, một dạng đã bị làm yếu hoặc bất hoạt, hay chỉ dẫn để tế bào tạm thời tạo ra một phần đó. Nhờ vậy cơ thể có thể tạo tế bào nhớ mà không phải trải qua bệnh do mầm bệnh tự nhiên gây ra.\nĐau chỗ tiêm, mệt hoặc sốt nhẹ là những phản ứng thường gặp và có thể xuất hiện khi hệ miễn dịch phản ứng. Không có những dấu hiệu này không có nghĩa là vaccine không hiệu quả. Tác dụng phụ nghiêm trọng hiếm gặp hơn nhiều. Vaccine khác nhau về mức bảo vệ, thời gian bảo vệ và số liều, nên thông tin cụ thể cần lấy từ cơ quan y tế.',
        en: '## Vaccines let the body practise\nA **vaccine** introduces the immune system to part of a germ, a weakened or inactivated form, or instructions that let cells briefly make one part. The body can then build memory cells without going through the disease caused by the natural germ.\nA sore arm, tiredness or mild fever are common reactions that can appear as the immune system responds. Not having them does not mean a vaccine has failed. Serious side effects are much rarer. Vaccines differ in the protection they give, how long it lasts and how many doses are needed, so specific advice should come from health authorities.',
      },
      source: 'https://en.wikipedia.org/wiki/Vaccine',
    },
    {
      type: 'text',
      md: {
        vi: '## Từ một người tới cả cộng đồng\nKhi nhiều người có miễn dịch, mầm bệnh khó tìm được người tiếp theo để lây hơn. Điều này có thể giúp bảo vệ cả những người không thể tiêm hoặc có đáp ứng miễn dịch yếu. Trong mô hình đơn giản, **ngưỡng miễn dịch cộng đồng** bằng 1 − 1/R0. Với R0 bằng 4, kết quả là 75%.\nNgoài đời phức tạp hơn. Con người không tiếp xúc ngẫu nhiên, miễn dịch có thể giảm theo thời gian, và một số vaccine ngăn bệnh nặng tốt hơn ngăn lây nhiễm. Vì vậy ngưỡng này giúp ta hiểu xu hướng, nhưng không phải vạch chắc chắn mà cứ vượt qua là dịch dừng ngay. Một khu vực có tỉ lệ miễn dịch thấp vẫn có thể bùng dịch dù mức trung bình cả nước cao.',
        en: '## From one person to a community\nWhen many people are immune, a germ finds it harder to reach its next host. This can help protect people who cannot be vaccinated or whose immune response is weak. In a simple model, the **herd-immunity threshold** is 1 − 1/R0. For an R0 of 4, that gives 75%.\nReal life is more complicated. People do not mix at random, immunity can fade, and some vaccines prevent severe illness better than they prevent spread. The threshold helps us understand trends, but crossing it does not guarantee that an outbreak stops at once. A poorly protected area can still have an outbreak even when the national average is high.',
      },
      source: 'https://en.wikipedia.org/wiki/Herd_immunity',
    },
    {
      type: 'text',
      source: 'https://en.wikipedia.org/wiki/Antigenic_drift',
      md: {
        vi: '## Vì sao có vaccine cần tiêm nhắc?\nTrí nhớ miễn dịch không phải lúc nào cũng giống nhau. Kháng thể có thể giảm dần, trong khi tế bào nhớ vẫn còn. **Liều nhắc** cho những tế bào này thêm một lần luyện tập và thường làm lượng kháng thể tăng lại.\nMột số mầm bệnh cũng thay đổi. Virus cúm tích luỹ các đột biến nhỏ làm đổi những phần mà kháng thể nhận ra, gọi là **trôi dạt kháng nguyên**. Vì vậy vaccine cúm được xem xét và cập nhật thường xuyên. Hai lý do này khác nhau: một bên là mức bảo vệ của cơ thể giảm, một bên là mầm bệnh đã thay đổi.',
        en: '## Why do some vaccines need boosters?\nImmune memory is not always the same. Antibody levels can fall while memory cells remain. A **booster** gives these cells more practice and usually raises antibody levels again.\nSome germs change too. Influenza viruses build up small mutations that alter the parts antibodies recognise, which is called **antigenic drift**. Flu vaccines are therefore reviewed and updated regularly. These are two different reasons: in one, the body’s protection has faded; in the other, the germ has changed.',
      },
    },
    {
      type: 'explore',
      page: '/biology/immunity/herd',
      title: { vi: 'Thử mô phỏng dịch lan', en: 'Try the outbreak simulation' },
      md: {
        vi: 'Đổi R0 và tỉ lệ người có miễn dịch để xem dịch lan thế nào.',
        en: 'Change R0 and the share of immune people to see how an outbreak spreads.',
      },
    },
    { type: 'quiz', ids: ['immunity-003', 'immunity-010'] },
  ],
  sources: [
    'https://en.wikipedia.org/wiki/Antigenic_drift',
    'https://en.wikipedia.org/wiki/Immunological_memory',
    'https://en.wikipedia.org/wiki/Vaccine',
    'https://en.wikipedia.org/wiki/Herd_immunity',
  ],
  domain: 'biology',
});

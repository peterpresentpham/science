import { defineLesson } from '../../src/lesson.ts';

/** Bài mở rộng, không thuộc SGK. AI soạn nháp, chờ duyệt. */
export default defineLesson({
  id: 'quantum-and-particles',
  order: 1,
  domain: 'physics',
  title: { vi: 'Từ từng chấm nhỏ đến hạt Higgs', en: 'From single dots to the Higgs boson' },
  goals: [
    {
      vi: 'Giải thích vì sao vân giao thoa chỉ hiện ra sau nhiều hạt.',
      en: 'Explain why fringes appear only after many particles.',
    },
    {
      vi: 'Nối mức năng lượng và xuyên hầm với mô hình lượng tử.',
      en: 'Connect energy levels and tunnelling to quantum models.',
    },
    {
      vi: 'Đọc dữ liệu hạt mà không kết luận vội.',
      en: 'Read particle data without jumping to conclusions.',
    },
  ],
  readingMinutes: 6,
  blocks: [
    {
      type: 'text',
      md: {
        vi: '## Một hạt, một chấm\nTrong thí nghiệm hai khe với từng hạt, mỗi hạt để lại **một chấm** trên màn. Ta không thể đoán trước chấm tiếp theo nằm ở đâu. Nhưng khi có nhiều chấm, chúng dày ở chỗ này, thưa ở chỗ khác và tạo thành vân giao thoa. Cơ học lượng tử tính được xác suất tại từng vị trí, chứ không chỉ ra chính xác vị trí của từng chấm.\nNếu thiết bị ghi lại được đầy đủ thông tin hạt đi qua khe nào, vân giao thoa hai khe biến mất. Điều này không cần con người nhìn vào kết quả. Quan trọng là trạng thái của hạt đã gắn với trạng thái của thiết bị ghi. Đây là chỗ dễ hiểu lầm khi ai đó nói rằng "ý thức làm thay đổi hạt".',
        en: '## One particle, one dot\nIn a double-slit experiment with single particles, each particle leaves **one dot** on the screen. We cannot predict where the next dot will land. As more appear, they become crowded in some places and sparse in others, forming interference fringes. Quantum mechanics gives the probability at each position, not the exact position of each dot.\nIf a device records full information about which slit each particle used, the two-slit fringes vanish. Nobody needs to look at the result. What matters is that the state of the particle has become linked to the state of the recording device. This point is often lost when people say that "consciousness changes the particle".',
      },
      source: 'https://en.wikipedia.org/wiki/Double-slit_experiment',
    },
    {
      type: 'text',
      md: {
        vi: '## Năng lượng chỉ có một số mức\nHãy tưởng tượng một electron bị nhốt giữa hai thành cao vô hạn. Sóng lượng tử của nó phải bằng 0 ở cả hai thành, nên chỉ một số dạng sóng phù hợp. Mỗi dạng ứng với một **mức năng lượng**. Trong mô hình này, năng lượng tỉ lệ với n² và với 1/L². Hộp càng ngắn, các mức càng cách xa nhau.\nKhi một hệ thật chuyển từ mức cao xuống mức thấp, nó có thể phát ra photon mang đúng phần năng lượng chênh lệch. Nguyên tử không phải là chiếc hộp một chiều, nên công thức của nó khác. Dù vậy, ý tưởng về các mức rời rạc giúp ta hiểu vì sao mỗi nguyên tố có những vạch phổ riêng.',
        en: '## Only certain energies are allowed\nImagine an electron trapped between two infinitely high walls. Its quantum wave must be zero at both walls, so only certain wave shapes fit. Each corresponds to an **energy level**. In this model, energy is proportional to n² and to 1/L². A shorter box spreads the levels further apart.\nWhen a real system drops from a higher level to a lower one, it can emit a photon carrying exactly the energy difference. An atom is not a one-dimensional box, so its formula is different. Still, the idea of separate levels helps explain why each element has its own spectral lines.',
      },
      source: 'https://en.wikipedia.org/wiki/Particle_in_a_box',
    },
    {
      type: 'text',
      md: {
        vi: '## Đi qua một rào cao hơn\nTrong vật lý cổ điển, quả bóng không đủ năng lượng thì không vượt qua được đồi. Với electron, sóng lượng tử không dừng đột ngột ở mép rào mà giảm dần bên trong. Nếu rào đủ mỏng, vẫn có một xác suất electron xuất hiện ở phía bên kia. Đó là **xuyên hầm**. Electron không cần mượn thêm năng lượng để đi qua rào.\nXác suất có thể giảm rất nhanh khi rào dày lên. Kính hiển vi quét xuyên hầm tận dụng điều này: chỉ cần khoảng cách giữa đầu dò và bề mặt thay đổi rất ít, dòng điện đã thay đổi rõ. Xuyên hầm cũng giúp giải thích phân rã alpha của hạt nhân.',
        en: '## Getting past a higher barrier\nIn classical physics, a ball without enough energy cannot get over a hill. For an electron, the quantum wave does not stop suddenly at the edge of a barrier but fades inside it. If the barrier is thin enough, there is a chance the electron will appear on the other side. This is **tunnelling**. It does not need to borrow extra energy to cross the barrier.\nThe chance can fall very quickly as the barrier gets thicker. A scanning tunnelling microscope uses this: even a tiny change in the distance between its tip and a surface clearly changes the current. Tunnelling also helps explain alpha decay in nuclei.',
      },
      source: 'https://en.wikipedia.org/wiki/Quantum_tunnelling',
    },
    {
      type: 'explore',
      page: '/physics/quantum',
      title: { vi: 'Thử ba thí nghiệm lượng tử', en: 'Try three quantum experiments' },
      md: {
        vi: 'Bắn từng hạt, thay đổi chiều dài hộp, rồi làm rào dày hơn.',
        en: 'Fire single particles, change the box length, then make the barrier thicker.',
      },
    },
    { type: 'quiz', ids: ['modern-physics-004', 'modern-physics-008', 'modern-physics-010'] },
    {
      type: 'text',
      md: {
        vi: '## Ghép quark thành hadron\nProton và neutron không phải hạt cơ bản. Trong cách mô tả bằng quark hoá trị, proton là **uud** và neutron là **udd**. Quark có điện tích bằng một phần ba hoặc hai phần ba điện tích cơ bản, nhưng những hadron không màu có điện tích nguyên. Ngoài quark hoá trị, bên trong còn có gluon và các cặp quark–phản quark.\nTổng khối lượng của ba quark hoá trị chỉ bằng khoảng 1% khối lượng proton. Phần lớn còn lại đến từ năng lượng của quark và gluon. Vì vậy, không thể tính khối lượng của proton bằng cách chỉ cộng khối lượng ba quark.',
        en: '## Building hadrons from quarks\nProtons and neutrons are not elementary particles. In terms of valence quarks, a proton is **uud** and a neutron is **udd**. Quarks have one third or two thirds of the elementary charge, but colour-neutral hadrons have whole-number charges. They also contain gluons and quark–antiquark pairs.\nThe masses of the three valence quarks add up to only about 1% of the mass of a proton. Most of the rest comes from the energy of quarks and gluons. You therefore cannot find the mass of a proton simply by adding up three quark masses.',
      },
      source: 'https://en.wikipedia.org/wiki/Quark_model',
    },
    {
      type: 'explore',
      page: '/physics/hadrons',
      title: { vi: 'Dựng proton và neutron', en: 'Build a proton and a neutron' },
      md: {
        vi: 'Chọn quark, rồi thử thêm một meson.',
        en: 'Choose the quarks, then try making a meson.',
      },
    },
    {
      type: 'text',
      md: {
        vi: '## Một gò nhỏ và một câu hỏi lớn\nMột boson Higgs có thể phân rã thành bốn lepton qua hai boson Z. Từ năng lượng và động lượng của bốn lepton, ta tính được **khối lượng bất biến** của cả nhóm. Nhiều sự kiện Higgs thật sẽ tạo thành một nhóm quanh 125 GeV. Nhưng các quá trình khác cũng tạo ra bốn lepton, nên không thể biết chắc nguồn gốc của một sự kiện riêng lẻ.\nCác nhà nghiên cứu so toàn bộ dữ liệu với phần nền dự đoán, xét sai số và kết hợp nhiều kênh phân rã. Đổi độ rộng cột có thể làm biểu đồ trông rất khác, nhất là khi có ít sự kiện. Một gò trên biểu đồ gợi ra câu hỏi, nhưng tự nó chưa phải là một khám phá.',
        en: '## A small bump and a big question\nA Higgs boson can decay into four leptons through two Z bosons. From the energy and momentum of those leptons, we can calculate the **invariant mass** of the whole group. Many real Higgs events form a group near 125 GeV. Other processes also produce four leptons, so we cannot be sure where a single event came from.\nResearchers compare all the data with the predicted background, account for uncertainties and combine several decay channels. Changing the bin width can make a chart look very different, especially with few events. A bump raises a question, but it is not a discovery by itself.',
      },
      source: 'https://en.wikipedia.org/wiki/Higgs_boson',
    },
    {
      type: 'explore',
      page: '/physics/higgs',
      title: { vi: 'Tìm trong dữ liệu thật của CMS', en: 'Search real CMS data' },
      md: {
        vi: 'So sánh nhóm gần 91 GeV với nhóm nhỏ gần 125 GeV.',
        en: 'Compare the group near 91 GeV with the smaller one near 125 GeV.',
      },
    },
    { type: 'quiz', ids: ['modern-physics-001', 'modern-physics-017', 'modern-physics-020'] },
  ],
  sources: [
    'https://en.wikipedia.org/wiki/Double-slit_experiment',
    'https://en.wikipedia.org/wiki/Particle_in_a_box',
    'https://en.wikipedia.org/wiki/Quantum_tunnelling',
    'https://en.wikipedia.org/wiki/Quark_model',
    'https://en.wikipedia.org/wiki/Higgs_boson',
  ],
});

import { defineQuiz } from '../../src/quiz.ts';

/**
 * 12 cung hoàng đạo; khớp nội dung các trang /astronomy/zodiac. Nội dung mở rộng, không thuộc chương
 * trình phổ thông; `grade` là trường bắt buộc nên xếp tạm lớp 10.
 */
export default defineQuiz({
  id: 'zodiac',
  domain: 'astronomy',
  title: { vi: '12 cung hoàng đạo', en: 'The 12 zodiac signs' },
  questions: [
    {
      id: 'zodiac-001',
      grade: 10,
      difficulty: 1,
      q: { vi: 'Hoàng đạo là gì?', en: 'What is the ecliptic?' },
      explain: {
        vi: 'Hoàng đạo là đường đi biểu kiến của Mặt Trời trên nền sao trong một năm. Đường này có vì Trái Đất quay quanh Mặt Trời.',
        en: "The ecliptic is the Sun's apparent path against the stars over a year. It exists because Earth orbits the Sun.",
      },
      source: 'https://en.wikipedia.org/wiki/Ecliptic',
      type: 'single',
      options: [
        { vi: 'Dải sáng của Ngân Hà', en: 'The glowing band of the Milky Way' },
        { vi: 'Quỹ đạo của Mặt Trăng quanh Trái Đất', en: "The Moon's orbit around Earth" },
        {
          vi: 'Đường đi biểu kiến của Mặt Trời trên nền sao',
          en: "The Sun's apparent path against the stars",
        },
        { vi: 'Đường chân trời vào ngày xuân phân', en: 'The horizon on the spring equinox' },
      ],
      answer: 2,
    },
    {
      id: 'zodiac-002',
      grade: 10,
      difficulty: 1,
      q: {
        vi: 'Theo ranh giới chòm sao của IAU, Mặt Trời đi qua bao nhiêu chòm trong một năm?',
        en: 'By the IAU boundaries, how many constellations does the Sun cross in a year?',
      },
      explain: {
        vi: 'Mặt Trời đi qua 13 chòm: 12 chòm cùng tên với các cung, và Xà Phu.',
        en: 'The Sun crosses 13 constellations: the 12 that share names with the signs, plus Ophiuchus.',
      },
      source: 'https://en.wikipedia.org/wiki/Zodiac',
      type: 'single',
      options: [
        { vi: '13', en: '13' },
        { vi: '12', en: '12' },
        { vi: '28', en: '28' },
        { vi: '88', en: '88' },
      ],
      answer: 0,
    },
    {
      id: 'zodiac-003',
      grade: 10,
      difficulty: 1,
      q: {
        vi: 'Chòm nào Mặt Trời đi qua nhưng không có cung tử vi cùng tên?',
        en: 'Which constellation does the Sun cross that has no horoscope sign named after it?',
      },
      explain: {
        vi: 'Mặt Trời đi qua Xà Phu từ khoảng 30/11 tới 18/12, giữa Thiên Yết và Nhân Mã.',
        en: 'The Sun is in Ophiuchus from about 30 November to 18 December, between Scorpius and Sagittarius.',
      },
      source: 'https://en.wikipedia.org/wiki/Ophiuchus_(constellation)',
      type: 'single',
      options: [
        { vi: 'Lạp Hộ', en: 'Orion' },
        { vi: 'Đại Hùng', en: 'Ursa Major' },
        { vi: 'Thiên Cầm', en: 'Lyra' },
        { vi: 'Xà Phu', en: 'Ophiuchus' },
      ],
      answer: 3,
    },
    {
      id: 'zodiac-004',
      grade: 10,
      difficulty: 1,
      q: {
        vi: 'Mỗi cung hoàng đạo rộng bao nhiêu độ?',
        en: 'How many degrees wide is each zodiac sign?',
      },
      explain: {
        vi: 'Vòng tròn 360° chia đều cho 12 cung, mỗi cung 30°. Các chòm sao cùng tên thì rộng hẹp khác nhau.',
        en: 'The 360° circle is split equally into 12 signs of 30°. The constellations of the same names have unequal widths.',
      },
      source: 'https://en.wikipedia.org/wiki/Zodiac',
      type: 'single',
      options: [
        { vi: '12°', en: '12°' },
        { vi: '30°', en: '30°' },
        { vi: '28°', en: '28°' },
        { vi: '45°', en: '45°' },
      ],
      answer: 1,
    },
    {
      id: 'zodiac-005',
      grade: 10,
      difficulty: 2,
      q: {
        vi: 'Vào nửa đêm, chòm hoàng đạo nào dễ thấy nhất?',
        en: 'Which zodiac constellation is best placed at midnight?',
      },
      explain: {
        vi: 'Lúc nửa đêm, ta nhìn về phía ngược với Mặt Trời, nên chòm đối diện Mặt Trời ở vị trí dễ quan sát nhất.',
        en: 'At midnight we face away from the Sun, so the constellation opposite it is best placed for viewing.',
      },
      source: 'https://en.wikipedia.org/wiki/Ecliptic',
      type: 'single',
      options: [
        { vi: 'Chòm Mặt Trời đang đứng trước', en: 'The one the Sun is in front of' },
        { vi: 'Luôn là chòm Bạch Dương', en: 'Always Aries' },
        { vi: 'Chòm đối diện với Mặt Trời', en: 'The one opposite the Sun' },
        { vi: 'Chòm gần sao Bắc Cực nhất', en: 'The one nearest the pole star' },
      ],
      answer: 2,
    },
    {
      id: 'zodiac-006',
      grade: 10,
      difficulty: 2,
      q: {
        vi: 'Vì sao Mặt Trăng và các hành tinh sáng luôn ở gần hoàng đạo?',
        en: 'Why do the Moon and bright planets always stay near the ecliptic?',
      },
      explain: {
        vi: 'Quỹ đạo của chúng chỉ nghiêng ít so với quỹ đạo Trái Đất, vì hệ Mặt Trời gần như phẳng.',
        en: "Their orbits are tilted only slightly from Earth's, because the solar system is nearly flat.",
      },
      source: 'https://en.wikipedia.org/wiki/Ecliptic',
      type: 'single',
      options: [
        {
          vi: 'Quỹ đạo của chúng gần như cùng một mặt phẳng',
          en: 'Their orbits lie in nearly the same plane',
        },
        { vi: 'Chúng bị các sao hoàng đạo hút về', en: 'The zodiac stars pull on them' },
        { vi: 'Chúng quay cùng tốc độ với Trái Đất', en: 'They spin at the same rate as Earth' },
        {
          vi: 'Chúng ở cùng khoảng cách tới Trái Đất',
          en: 'They are all the same distance from Earth',
        },
      ],
      answer: 0,
    },
    {
      id: 'zodiac-007',
      grade: 10,
      difficulty: 1,
      q: {
        vi: 'Nguyên nhân chính khiến cung tử vi và chòm sao cùng tên lệch nhau là gì?',
        en: 'What is the main reason horoscope signs and constellations of the same name no longer line up?',
      },
      explain: {
        vi: 'Do tuế sai, trục Trái Đất đổi hướng chậm, nên điểm xuân phân trôi so với nền sao. Cung phương Tây bắt đầu từ điểm này.',
        en: "Precession slowly changes the direction of Earth's axis, so the spring equinox drifts against the stars. Western signs start from that point.",
      },
      source: 'https://en.wikipedia.org/wiki/Axial_precession',
      type: 'single',
      options: [
        { vi: 'Các hành tinh đổi quỹ đạo', en: 'Planets changing orbits' },
        { vi: 'Mặt Trăng xa dần Trái Đất', en: 'The Moon moving away from Earth' },
        { vi: 'Mặt Trời thay đổi độ sáng', en: "Changes in the Sun's brightness" },
        { vi: 'Tuế sai của trục Trái Đất', en: "Precession of Earth's axis" },
      ],
      answer: 3,
    },
    {
      id: 'zodiac-008',
      grade: 10,
      difficulty: 2,
      q: {
        vi: 'Điểm xuân phân trôi 1° so với nền sao trong khoảng bao lâu?',
        en: 'About how long does the spring equinox take to drift 1° against the stars?',
      },
      explain: {
        vi: 'Tốc độ tuế sai là khoảng 50,3″ mỗi năm, tức 1° trong khoảng 72 năm và trọn một vòng trong gần 26.000 năm.',
        en: 'Precession runs at about 50.3″ a year: 1° in about 72 years, and a full circle in nearly 26,000 years.',
      },
      source: 'https://en.wikipedia.org/wiki/Axial_precession',
      type: 'single',
      options: [
        { vi: '1 năm', en: '1 year' },
        { vi: '72 năm', en: '72 years' },
        { vi: '12 năm', en: '12 years' },
        { vi: '2.000 năm', en: '2,000 years' },
      ],
      answer: 1,
    },
    {
      id: 'zodiac-009',
      grade: 10,
      difficulty: 1,
      q: {
        vi: 'Ngày nay, điểm xuân phân nằm trong chòm sao nào?',
        en: 'Which constellation is the spring equinox in today?',
      },
      explain: {
        vi: 'Tuế sai đã đưa điểm xuân phân từ Bạch Dương sang Song Ngư. Tiếp theo, nó sẽ sang Bảo Bình.',
        en: 'Precession has carried the equinox from Aries into Pisces. Aquarius comes next.',
      },
      source: 'https://en.wikipedia.org/wiki/Axial_precession',
      type: 'single',
      options: [
        { vi: 'Bạch Dương', en: 'Aries' },
        { vi: 'Bảo Bình', en: 'Aquarius' },
        { vi: 'Song Ngư', en: 'Pisces' },
        { vi: 'Kim Ngưu', en: 'Taurus' },
      ],
      answer: 2,
    },
    {
      id: 'zodiac-010',
      grade: 10,
      difficulty: 2,
      q: {
        vi: 'Sao nào từng là sao gần cực Bắc bầu trời nhất vào thời xây kim tự tháp Giza?',
        en: 'Which star was nearest the north celestial pole when the Giza pyramids were built?',
      },
      explain: {
        vi: 'Vì tuế sai, sao Bắc Cực thay đổi theo thời gian. Khi đó là Thuban trong chòm Thiên Long, nay là Polaris.',
        en: 'Precession changes the pole star over time. Then it was Thuban, in Draco; today it is Polaris.',
      },
      source: 'https://en.wikipedia.org/wiki/Pole_star',
      type: 'single',
      options: [
        { vi: 'Thuban', en: 'Thuban' },
        { vi: 'Polaris', en: 'Polaris' },
        { vi: 'Vega', en: 'Vega' },
        { vi: 'Antares', en: 'Antares' },
      ],
      answer: 0,
    },
    {
      id: 'zodiac-011',
      grade: 10,
      difficulty: 3,
      q: {
        vi: 'Cung trong chiêm tinh Ấn Độ khác cung phương Tây chủ yếu ở điểm nào?',
        en: 'What is the main difference between Indian and Western zodiac signs?',
      },
      explain: {
        vi: 'Cả hai đều có 12 cung 30°. Ấn Độ neo các cung theo sao, còn phương Tây neo theo điểm xuân phân. Hiện hai hệ lệch nhau khoảng 24°.',
        en: 'Both use 12 signs of 30°. India ties them to the stars, the West to the spring equinox. They are now about 24° apart.',
      },
      source: 'https://en.wikipedia.org/wiki/Zodiac',
      type: 'single',
      options: [
        { vi: 'Ấn Độ có 13 cung, phương Tây có 12', en: 'India has 13 signs; the West has 12' },
        { vi: 'Ấn Độ chỉ theo dõi Sao Mộc', en: 'India tracks only Jupiter' },
        { vi: 'Cung Ấn Độ rộng 45°', en: 'Indian signs are 45° wide' },
        {
          vi: 'Ấn Độ neo cung theo sao, phương Tây theo điểm xuân phân',
          en: 'India uses the stars; the West uses the spring equinox',
        },
      ],
      answer: 3,
    },
    {
      id: 'zodiac-012',
      grade: 10,
      difficulty: 2,
      q: {
        vi: 'Các nhà thiên văn của nền văn minh nào đầu tiên chia hoàng đạo thành 12 cung 30°?',
        en: 'Which astronomers first divided the ecliptic into 12 signs of 30°?',
      },
      explain: {
        vi: 'Các nhà thiên văn Babylon làm việc này vào khoảng cuối thế kỷ 5 TCN, theo mẫu năm lý tưởng gồm 12 tháng, mỗi tháng 30 ngày.',
        en: 'Babylonian astronomers did so around the end of the 5th century BCE, modelled on an ideal year of 12 months of 30 days.',
      },
      source: 'https://en.wikipedia.org/wiki/Zodiac',
      type: 'single',
      options: [
        { vi: 'La Mã', en: 'Roman' },
        { vi: 'Babylon', en: 'Babylonian' },
        { vi: 'Trung Hoa', en: 'Chinese' },
        { vi: 'Maya', en: 'Maya' },
      ],
      answer: 1,
    },
    {
      id: 'zodiac-013',
      grade: 10,
      difficulty: 3,
      q: {
        vi: 'Trong MUL.APIN, các sao của Bạch Dương ngày nay được gọi là gì?',
        en: "In MUL.APIN, what were the stars of today's Aries called?",
      },
      explain: {
        vi: 'Tên LÚ.ḪUN.GÁ nghĩa là "Người làm thuê". Hình con cừu xuất hiện về sau.',
        en: 'The name LÚ.ḪUN.GÁ means "the Hired Man". The ram came later.',
      },
      source: 'https://en.wikipedia.org/wiki/Aries_(constellation)',
      type: 'single',
      options: [
        { vi: 'Con cừu đực', en: 'The Ram' },
        { vi: 'Cái cày', en: 'The Plough' },
        { vi: 'Người làm thuê', en: 'The Hired Man' },
        { vi: 'Thần Mặt Trời', en: 'The Sun God' },
      ],
      answer: 2,
    },
    {
      id: 'zodiac-014',
      grade: 10,
      difficulty: 2,
      q: {
        vi: 'Trước đây, chòm Thiên Bình còn được xem là bộ phận của con vật nào?',
        en: 'The stars of Libra were also seen as part of which animal?',
      },
      explain: {
        vi: 'Các sao này từng được xem là càng của Bọ Cạp. Hai sao chính nay vẫn mang tên Ả Rập nghĩa là "càng".',
        en: 'They were seen as the Scorpion\'s claws. Its two main stars still have Arabic names meaning "claw".',
      },
      source: 'https://en.wikipedia.org/wiki/Libra_(constellation)',
      type: 'single',
      options: [
        { vi: 'Bọ cạp', en: 'A scorpion' },
        { vi: 'Sư tử', en: 'A lion' },
        { vi: 'Cua', en: 'A crab' },
        { vi: 'Bò', en: 'A bull' },
      ],
      answer: 0,
    },
    {
      id: 'zodiac-015',
      grade: 10,
      difficulty: 2,
      q: {
        vi: 'Phù điêu hoàng đạo Dendera đến từ đâu?',
        en: 'Where does the Dendera zodiac relief come from?',
      },
      explain: {
        vi: 'Phù điêu nằm trên trần một nhà nguyện trong đền Hathor ở Dendera, Ai Cập, có niên đại khoảng 50 TCN. Nay nó ở Bảo tàng Louvre.',
        en: 'It was a chapel ceiling in the temple of Hathor at Dendera, Egypt, dated to about 50 BCE. It is now in the Louvre.',
      },
      source: 'https://en.wikipedia.org/wiki/Dendera_zodiac',
      type: 'single',
      options: [
        { vi: 'Hy Lạp', en: 'Greece' },
        { vi: 'Ấn Độ', en: 'India' },
        { vi: 'Iraq', en: 'Iraq' },
        { vi: 'Ai Cập', en: 'Egypt' },
      ],
      answer: 3,
    },
    {
      id: 'zodiac-016',
      grade: 10,
      difficulty: 2,
      q: {
        vi: '28 tú của Trung Hoa chủ yếu dùng để theo dõi thiên thể nào?',
        en: "What did China's 28 mansions mainly track?",
      },
      explain: {
        vi: 'Mặt Trăng đi hết một vòng so với nền sao trong khoảng 27,3 ngày, nên mỗi tú ứng với khoảng một ngày.',
        en: 'The Moon circles the sky against the stars in about 27.3 days, so each mansion is roughly one day.',
      },
      source: 'https://en.wikipedia.org/wiki/Twenty-Eight_Mansions',
      type: 'single',
      options: [
        { vi: 'Mặt Trời', en: 'The Sun' },
        { vi: 'Mặt Trăng', en: 'The Moon' },
        { vi: 'Sao Hoả', en: 'Mars' },
        { vi: 'Sao chổi', en: 'Comets' },
      ],
      answer: 1,
    },
    {
      id: 'zodiac-017',
      grade: 10,
      difficulty: 1,
      q: {
        vi: 'Trong lịch Việt Nam, năm Mão ứng với con vật nào?',
        en: 'Which animal stands for the year of Mão in the Vietnamese calendar?',
      },
      explain: {
        vi: 'Ở Việt Nam là con mèo, còn ở Trung Quốc là con thỏ. Hiện chưa có lời giải thích chắc chắn cho khác biệt này.',
        en: 'In Vietnam it is the cat; in China it is the rabbit. There is no certain explanation for the difference.',
      },
      source: 'https://en.wikipedia.org/wiki/Chinese_zodiac',
      type: 'single',
      options: [
        { vi: 'Thỏ', en: 'Rabbit' },
        { vi: 'Hổ', en: 'Tiger' },
        { vi: 'Mèo', en: 'Cat' },
        { vi: 'Dê', en: 'Goat' },
      ],
      answer: 2,
    },
    {
      id: 'zodiac-018',
      grade: 10,
      difficulty: 2,
      q: {
        vi: 'Trong thử nghiệm mù đôi của Carlson (1985), nhà chiêm tinh chọn hồ sơ khớp với lá số tốt tới mức nào?',
        en: "In Carlson's double-blind test (1985), how well did astrologers match charts to profiles?",
      },
      explain: {
        vi: 'Với ba hồ sơ để chọn, kết quả của họ không tốt hơn đoán mò.',
        en: 'With three profiles to choose from, they did no better than chance.',
      },
      source: 'https://en.wikipedia.org/wiki/Astrology_and_science',
      type: 'single',
      options: [
        { vi: 'Không hơn đoán mò', en: 'No better than chance' },
        { vi: 'Đúng gần như mọi lần', en: 'Right almost every time' },
        { vi: 'Đúng ở mọi cung trừ Xà Phu', en: 'Right for every sign but Ophiuchus' },
        { vi: 'Luôn sai', en: 'Always wrong' },
      ],
      answer: 0,
    },
    {
      id: 'zodiac-019',
      grade: 10,
      difficulty: 1,
      q: { vi: 'Hiệu ứng Forer (hay Barnum) là gì?', en: 'What is the Forer (or Barnum) effect?' },
      explain: {
        vi: 'Nhiều người thấy những câu mô tả chung chung rất đúng với mình. Sinh viên của Forer đều nhận cùng một đoạn, nhưng chấm trung bình 4,30/5.',
        en: "People often find vague, general statements very accurate about themselves. Forer's students all got the same text, yet rated it 4.30/5 on average.",
      },
      source: 'https://en.wikipedia.org/wiki/Barnum_effect',
      type: 'single',
      options: [
        {
          vi: 'Sinh cùng ngày thì có tính cách giống nhau',
          en: 'Sharing a birthday means sharing a personality',
        },
        { vi: 'Trăng tròn làm người ta khó ngủ', en: 'Full moons disturbing sleep' },
        { vi: 'Sao Hoả khiến vận động viên khoẻ hơn', en: 'Mars making athletes stronger' },
        {
          vi: 'Thấy mô tả chung chung đúng riêng với mình',
          en: 'Finding vague statements personally accurate',
        },
      ],
      answer: 3,
    },
    {
      id: 'zodiac-020',
      grade: 10,
      difficulty: 3,
      q: {
        vi: 'Những hệ nào neo các phần theo sao, không theo điểm xuân phân? Chọn tất cả đáp án đúng.',
        en: 'Which systems are tied to the stars rather than the spring equinox? Select all that apply.',
      },
      explain: {
        vi: 'Cung Babylon, rashi và nakshatra đều neo theo sao. Cung phương Tây neo theo điểm xuân phân, còn 12 con giáp thuộc về lịch, không chia bầu trời.',
        en: 'Babylonian signs, rashis and nakshatras are tied to the stars. Western signs use the spring equinox, and the 12 animals belong to the calendar, not the sky.',
      },
      source: 'https://en.wikipedia.org/wiki/Zodiac',
      type: 'multi',
      options: [
        { vi: 'Cung phương Tây', en: 'Western signs' },
        { vi: 'Cung Babylon', en: 'Babylonian signs' },
        { vi: 'Rashi của Ấn Độ', en: 'Indian rashis' },
        { vi: '12 con giáp', en: 'The 12 animals' },
        { vi: 'Nakshatra của Ấn Độ', en: 'Indian nakshatras' },
      ],
      answer: [1, 2, 4],
    },
    {
      id: 'zodiac-021',
      grade: 10,
      difficulty: 3,
      q: {
        vi: 'Những điều nào là hệ quả của tuế sai? Chọn tất cả đáp án đúng.',
        en: 'Which of these result from precession? Select all that apply.',
      },
      explain: {
        vi: 'Tuế sai làm đổi sao Bắc Cực và làm điểm xuân phân trôi qua các chòm. Ngày và đêm có do Trái Đất tự quay; tuần trăng có do vị trí của Mặt Trăng so với Mặt Trời.',
        en: "Precession changes the pole star and moves the equinox through the constellations. Day and night come from Earth's rotation; Moon phases come from the Moon's position relative to the Sun.",
      },
      source: 'https://en.wikipedia.org/wiki/Axial_precession',
      type: 'multi',
      options: [
        { vi: 'Sao Bắc Cực thay đổi', en: 'The pole star changes' },
        { vi: 'Có ngày và đêm', en: 'Day and night' },
        { vi: 'Có các tuần trăng', en: 'The phases of the Moon' },
        { vi: 'Điểm xuân phân trôi qua các chòm', en: 'The equinox drifts through constellations' },
      ],
      answer: [0, 3],
    },
  ],
});

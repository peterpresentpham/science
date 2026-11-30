import { defineLesson } from '../../src/lesson.ts';

/** Bài mở rộng, không thuộc SGK. AI soạn nháp, chờ duyệt. */
export default defineLesson({
  id: 'plant-light-water',
  order: 3,
  title: { vi: 'Đọc ánh sáng và nước qua chiếc lá', en: 'Reading light and water from a leaf' },
  goals: [
    {
      vi: 'Giải thích vì sao thiếu sáng làm cây yếu dần.',
      en: 'Explain why low light gradually weakens a plant.',
    },
    {
      vi: 'Nhận ra yếu tố đang giới hạn quang hợp.',
      en: 'Recognise what is limiting photosynthesis.',
    },
    {
      vi: 'Kiểm tra đất trước khi kết luận cây thiếu nước.',
      en: 'Check the soil before deciding that a plant is thirsty.',
    },
  ],
  readingMinutes: 5,
  blocks: [
    {
      type: 'text',
      md: {
        vi: '## Chiếc lá vừa thu vừa chi\nCây dùng năng lượng ánh sáng để tạo đường từ CO₂ và nước. Đường này giúp cây lớn và duy trì hoạt động. Cùng lúc đó, tế bào vẫn **hô hấp**: chúng dùng đường để lấy năng lượng và thải CO₂. Hô hấp diễn ra cả ngày lẫn đêm, còn quang hợp cần ánh sáng.\nCó thể xem đường như thu nhập và chi tiêu của cây. Khi phần làm ra nhiều hơn phần dùng, cây có thêm nguyên liệu để lớn hoặc dự trữ. Khi phần làm ra ít hơn, cây phải dùng phần dự trữ. Vì vậy một cây vẫn còn xanh chưa chắc đang khoẻ hoặc đang lớn.',
        en: '## Leaves earn and spend\nPlants use light energy to make sugar from CO₂ and water. That sugar fuels growth and keeps the plant working. Meanwhile, its cells also **respire**, using sugar for energy and releasing CO₂. Respiration continues day and night, while photosynthesis needs light.\nThink of sugar as a plant’s income and spending. If it makes more than it uses, it has extra material to grow or store. If it makes less, it must draw on its reserves. A plant that is still green may therefore be neither healthy nor growing.',
      },
      source: 'https://en.wikipedia.org/wiki/Photosynthesis',
    },
    {
      type: 'text',
      md: {
        vi: '## Bao nhiêu ánh sáng là đủ?\nỞ **điểm bù ánh sáng**, lượng CO₂ lá lấy vào vừa bằng lượng thải ra. Tối hơn mức này, lá bị lỗ. Nhưng chỉ hoà vốn vào ban ngày vẫn chưa đủ: cây còn phải bù cho ban đêm, cho thân và rễ. Lá ưa bóng thường hô hấp chậm hơn, nên hoà vốn ở chỗ tối hơn lá ưa sáng.\nThêm ánh sáng giúp quang hợp tăng khi ánh sáng là **yếu tố giới hạn**. Khi lá đã bão hoà, CO₂, nhiệt độ hoặc hoạt động của enzyme có thể trở thành chỗ nghẽn. Nắng quá mạnh còn có thể làm hỏng lá, nhất là khi cây vừa chuyển từ chỗ tối ra. Vì vậy nên tăng ánh sáng từ từ và quan sát lá mới.',
        en: '## How much light is enough?\nAt the **light compensation point**, a leaf takes in as much CO₂ as it releases. In dimmer light, it runs at a loss. Breaking even by day is still not enough, because the plant must also make up for the night, its stems and its roots. Shade leaves usually respire more slowly, so they break even in dimmer places than sun leaves.\nMore light boosts photosynthesis while light is the **limiting factor**. Once a leaf is saturated, CO₂, temperature or enzyme activity may become the bottleneck. Strong sun can also damage leaves, especially just after a move from a dim spot. Increase light gradually and watch the new leaves.',
      },
      source: 'https://en.wikipedia.org/wiki/Compensation_point',
    },
    {
      type: 'explore',
      page: '/biology/plants/photosynthesis',
      title: { vi: 'Vận hành nhà máy lá', en: 'Run the leaf factory' },
      md: {
        vi: 'Tìm mức sáng hoà vốn của lá ưa bóng, rồi so với lá ưa sáng.',
        en: 'Find the break-even light level for a shade leaf, then compare it with a sun leaf.',
      },
    },
    { type: 'quiz', ids: ['plants-008', 'plants-009'] },
    {
      type: 'text',
      md: {
        vi: '## Cây rũ không phải lúc nào cũng khát\nRễ cần cả nước lẫn không khí. Khi đất quá khô, rễ không lấy đủ nước. Khi đất ướt quá lâu, nước chiếm chỗ của không khí, rễ có thể hỏng và cũng không hút được nước. Cả hai trường hợp đều có thể làm cây **rũ lá**.\nTrước khi tưới, hãy chạm vào đất, nhấc chậu để xem nặng hay nhẹ và kiểm tra lỗ thoát nước. Nếu đất ướt và gốc mềm, tưới thêm có thể làm vấn đề nặng hơn. Không nên tưới cứng nhắc theo lịch: ánh sáng, nhiệt độ, loại đất và cỡ chậu đều làm thay đổi tốc độ khô. Với cây mọng nước, thường nên chờ đất khô hẳn. Nhiều cây ưa ẩm lại không chịu được như vậy.',
        en: '## A drooping plant is not always thirsty\nRoots need both water and air. In very dry soil, they cannot take up enough water. In soil that stays wet too long, water displaces the air, and damaged roots cannot take up water either. Both can make leaves **droop**.\nBefore watering, feel the soil, lift the pot to judge its weight and check the drainage holes. If the soil is wet and the stem base is soft, more water can make things worse. Avoid a fixed schedule, because light, temperature, soil and pot size all affect how quickly soil dries. Succulents usually prefer soil to dry out fully, but many moisture-loving plants cannot cope with that.',
      },
      source:
        'https://extension.umd.edu/resources/yard-garden/indoor-plants/indoor-plant-problems-nonliving',
    },
    {
      type: 'explore',
      page: '/biology/plants/care',
      title: { vi: 'Hỏi bác sĩ cây', en: 'Ask the plant doctor' },
      md: {
        vi: 'Chọn dấu hiệu ở lá, đất và chỗ đặt để xem nên kiểm tra gì trước.',
        en: 'Choose signs from the leaves, soil and location to see what to check first.',
      },
    },
    {
      type: 'text',
      source: 'https://en.wikipedia.org/wiki/Transpiration',
      md: {
        vi: '## Nước đi đâu sau khi vào rễ?\nPhần lớn nước mà rễ hút lên không ở lại trong cây. Nó theo mạch dẫn lên lá rồi thoát ra qua những lỗ nhỏ gọi là **khí khổng**. Đây là **thoát hơi nước**. Khí khổng cũng là nơi CO₂ đi vào, nên cây luôn phải cân nhắc: mở ra để lấy CO₂ thì mất nước, khép lại để giữ nước thì lấy được ít CO₂ hơn.\nNắng, gió và không khí khô thường làm cây mất nước nhanh hơn. Trong bình kín, không khí sớm gần bão hoà hơi nước. Một phần hơi nước đọng trên kính rồi chảy về đất, nhờ vậy bình cần tưới ít hơn hẳn. Nhưng bình kín vẫn cần đủ sáng và không nên đặt dưới nắng trực tiếp, vì bên trong có thể nóng lên rất nhanh.',
        en: '## Where does water go after it enters the roots?\nMost of the water taken up by roots does not stay in the plant. It travels up to the leaves and escapes through tiny pores called **stomata**. This is **transpiration**. CO₂ enters through stomata too, so plants face a trade-off: open pores let in CO₂ but lose water, while closed pores save water but let in less CO₂.\nSun, wind and dry air usually make plants lose water faster. In a closed jar, the air soon becomes almost saturated. Some vapour condenses on the glass and runs back to the soil, so the jar needs far less watering. It still needs enough light but should stay out of direct sun, because the inside can heat up very quickly.',
      },
    },
    {
      type: 'explore',
      page: '/biology/plants/terrarium',
      title: { vi: 'Quan sát bình cây trong 7 ngày', en: 'Watch a terrarium for seven days' },
      md: {
        vi: 'So sánh bình đóng kín với bình không nắp: nước và CO₂ thay đổi thế nào?',
        en: 'Compare a sealed jar with an open one: how do water and CO₂ change?',
      },
    },
    { type: 'quiz', ids: ['plants-005', 'plants-012', 'plants-019'] },
  ],
  sources: [
    'https://en.wikipedia.org/wiki/Transpiration',
    'https://en.wikipedia.org/wiki/Photosynthesis',
    'https://en.wikipedia.org/wiki/Compensation_point',
    'https://extension.umd.edu/resources/yard-garden/indoor-plants/indoor-plant-problems-nonliving',
  ],
  domain: 'biology',
});

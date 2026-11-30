import { expect, test } from '@playwright/test';

test.describe('Khoa học: trang chủ theo mảng và phần vật lý', () => {
  test('home lists every science area and links into each', async ({ page }) => {
    await page.goto('/vi/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Hoá học', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Vật lý', level: 2 })).toBeVisible();
    await page
      .getByRole('link', { name: /Vật lý/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/vi\/physics\/$/);
  });

  test('header switches area and highlights the current one', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/vi/chemistry/');
    const areas = page.getByRole('list', { name: 'Mảng khoa học' });
    await expect(areas.getByRole('link', { name: 'Hoá học' })).toHaveAttribute(
      'aria-current',
      'true'
    );
    await areas.getByRole('link', { name: 'Vật lý' }).click();
    await expect(page).toHaveURL(/\/vi\/physics\/$/);
    await expect(areas.getByRole('link', { name: 'Vật lý' })).toHaveAttribute(
      'aria-current',
      'true'
    );
    await expect(page.locator('[data-domain="physics"]').first()).toBeAttached();
  });

  test('Standard Model chart shows 17 particles and opens a particle page', async ({ page }) => {
    await page.goto('/vi/physics/particles/');
    await expect(page.locator('a[href*="/physics/particle/"][aria-label]')).toHaveCount(17);
    await page.getByRole('link', { name: 'Quark đỉnh (t)' }).click();
    await expect(page).toHaveURL(/\/vi\/physics\/particle\/top\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quark đỉnh');
    await expect(page.getByText('172,57 GeV')).toBeVisible();
  });

  test('quark page lists hadrons that contain it', async ({ page }) => {
    await page.goto('/en/physics/particle/up/');
    await expect(page.getByRole('heading', { name: 'Found in' })).toBeVisible();
    await expect(page.getByText('Proton', { exact: true })).toBeVisible();
  });

  test('command palette finds particles', async ({ page }) => {
    await page.goto('/vi/');
    await page.waitForLoadState('networkidle');
    await page.keyboard.press('Control+K');
    await page.getByRole('combobox').fill('higgs');
    await expect(page.getByRole('option', { name: /Boson Higgs/ })).toBeVisible();
  });
});

test.describe('Sinh học: hệ miễn dịch', () => {
  test('home shows the biology area and the hub links to the immune system', async ({ page }) => {
    await page.goto('/vi/');
    await expect(page.getByRole('heading', { name: 'Sinh học', level: 2 })).toBeVisible();
    await page.goto('/vi/biology/');
    await expect(page.locator('[data-domain="biology"]').first()).toBeAttached();
    await page
      .getByRole('link', { name: /Hệ miễn dịch/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/vi\/biology\/immunity\/$/);
  });

  test('journey steps through the stages and asks for a prediction', async ({ page }) => {
    await page.goto('/vi/biology/immunity/');
    const journey = page.getByRole('region', { name: 'Hành trình một vết xước' });
    await expect(journey.getByRole('heading', { name: 'Hàng rào bị thủng' })).toBeVisible();
    await expect(journey.getByText('Mốc 1/8')).toBeVisible();

    await journey.getByRole('button', { name: 'Tiếp' }).click();
    await expect(journey.getByRole('heading', { name: 'Báo động' })).toBeVisible();
    await journey.getByRole('button', { name: 'Kháng thể' }).click();
    await expect(journey.getByText('Chưa đúng.')).toBeVisible();
    await expect(journey.getByText(/Đáp án: Bạch cầu trung tính/)).toBeVisible();

    // Nhảy thẳng tới mốc cuối bằng nhãn thời gian
    await journey.getByRole('button', { name: 'Nhiều năm sau' }).click();
    await expect(journey.getByRole('heading', { name: 'Trí nhớ' })).toBeVisible();
    await expect(journey.getByText('Mốc 8/8')).toBeVisible();
    await expect(journey.getByRole('button', { name: 'Xem lại từ đầu' })).toBeVisible();
  });

  test('journey cell links open the cell cards page', async ({ page }) => {
    await page.goto('/vi/biology/immunity/');
    const journey = page.getByRole('region', { name: 'Hành trình một vết xước' });
    await journey.getByRole('button', { name: 'Vài giờ' }).click();
    await journey.getByRole('link', { name: /Bạch cầu trung tính/ }).click();
    await expect(page).toHaveURL(/\/vi\/biology\/immunity\/cells\/#cell-neutrophil$/);
    await expect(page.locator('#cell-neutrophil')).toBeVisible();
  });

  test('cell tree shows the path and the filters narrow the cards', async ({ page }) => {
    await page.goto('/vi/biology/immunity/cells/');
    await expect(page.locator('#cells li[id^="cell-"]')).toHaveCount(13);
    const tree = page.getByRole('region', { name: 'Cây biệt hoá' });
    await tree.getByRole('button', { name: 'Tương bào' }).first().click();
    await expect(page).toHaveURL(/\?cell=plasma-cell$/);
    await expect(tree.getByRole('listitem').filter({ hasText: 'Tế bào B' }).first()).toBeVisible();
    await page
      .getByRole('group', { name: 'Lớp' })
      .getByRole('button', { name: /bẩm sinh/i })
      .click();
    await expect(page.getByText(/^\d+ \/ 13 tế bào$/)).not.toHaveText('13 / 13 tế bào');
  });

  test('memory lab: first infection makes you sick, the second time does not', async ({ page }) => {
    await page.goto('/vi/biology/immunity/memory/');
    const lab = page.getByRole('region', { name: 'Lần 1, lần 2' });
    await expect(lab.getByText(/^Có triệu chứng khoảng \d+ ngày/)).toHaveCount(1);
    await lab.getByRole('button', { name: 'Chưa từng gặp' }).click();
    await expect(lab.getByText(/^Có triệu chứng khoảng \d+ ngày/)).toHaveCount(1);
    await expect(lab.getByText('Chưa gặp mầm bệnh này', { exact: false })).toBeVisible();
    await lab.getByRole('button', { name: 'Tiêm vaccine' }).click();
    await expect(lab.getByText(/^Có triệu chứng/)).toHaveCount(0);
  });
});

test.describe('Sinh học: kháng thể', () => {
  test('diagram regions explain themselves', async ({ page }) => {
    await page.goto('/vi/biology/immunity/antibodies/');
    const structure = page.getByRole('region', { name: 'Hình dạng thật của một kháng thể' });
    await structure.getByRole('button', { name: 'Bản lề' }).first().click();
    await expect(structure.getByText(/hai cánh tay mở rộng hay khép lại/)).toBeVisible();
    await structure.getByRole('button', { name: 'Chuỗi', exact: true }).click();
    await expect(structure.getByText('Chuỗi nặng (2)')).toBeVisible();
  });

  test('clonal selection finds matching B cells and expands them', async ({ page }) => {
    await page.goto('/vi/biology/immunity/antibodies/');
    const clonal = page.getByRole('region', { name: 'Chọn lọc dòng' });
    await clonal.getByRole('button', { name: 'Kháng nguyên 1' }).click();
    await expect(clonal.getByText(/^Chỉ \d+ trong 96 tế bào B khớp/)).toBeVisible();
    await clonal.getByRole('slider').fill('7');
    await expect(clonal.getByText(/sau vài ngày đã có khoảng/)).toBeVisible();
  });

  test('V(D)J builder assembles a gene', async ({ page }) => {
    await page.goto('/vi/biology/immunity/antibodies/');
    const vdj = page.getByRole('region', { name: 'Ghép gen V(D)J' });
    await vdj.getByRole('button', { name: 'Ghép một tế bào B' }).click();
    await expect(vdj.getByText('Gen đã ghép')).toBeVisible();
    await vdj.getByRole('button', { name: 'Ghép tế bào khác' }).click();
    await expect(vdj.getByText(/^Đã ghép 2 tế bào B/)).toBeVisible();
  });
});

test.describe('Sinh học: miễn dịch cộng đồng và nhóm máu', () => {
  test('herd simulation: measles above the threshold stays small', async ({ page }) => {
    await page.goto('/vi/biology/immunity/herd/');
    const lab = page.getByRole('region', { name: 'Một cộng đồng 400 người' });
    await lab.getByRole('button', { name: /^Sởi/ }).click();
    await expect(page).toHaveURL(/r0=15/);
    await expect(lab.getByText(/^Dưới ngưỡng miễn dịch cộng đồng/)).toBeVisible();
    await lab.getByRole('slider').nth(1).fill('100');
    await expect(lab.getByText(/^Trên ngưỡng miễn dịch cộng đồng/)).toBeVisible();
    await lab.getByRole('button', { name: 'Tới cuối' }).click();
    await expect(lab.getByText(/^Đợt dịch kéo dài/)).toBeVisible();
  });

  test('blood types: pairs and the compatibility table agree', async ({ page }) => {
    await page.goto('/vi/biology/immunity/blood-types/');
    const lab = page.getByRole('region', { name: 'Thử truyền máu' });
    await expect(lab.getByText('A+ → O+: không hợp, hồng cầu bị vón')).toBeVisible();
    await lab
      .getByRole('group', { name: 'Người nhận' })
      .getByRole('button', { name: 'AB+' })
      .click();
    await expect(lab.getByText('A+ → AB+: hợp')).toBeVisible();
    await page.getByRole('button', { name: 'Cho O+, nhận O−: Lệch Rh (nên tránh)' }).click();
    await expect(lab.getByText('O+ → O−: nên tránh (lệch Rh)')).toBeVisible();
    await expect(page).toHaveURL(/donor=Opos/);
  });
});

test.describe('Sinh học: khi miễn dịch trục trặc, hiểu lầm, bản đồ cơ quan', () => {
  test('disorders grid, allergy steps and the HIV chart', async ({ page }) => {
    await page.goto('/vi/biology/immunity/disorders/');
    const grid = page.getByRole('region', { name: 'Nhắm vào gì, mạnh cỡ nào' });
    await expect(grid.getByRole('heading', { name: 'Dị ứng' })).toBeVisible();
    await grid.getByRole('button', { name: 'Chính cơ thể, phản ứng Vừa đủ: Tự miễn' }).click();
    await expect(grid.getByRole('heading', { name: 'Tự miễn' })).toBeVisible();
    await expect(page).toHaveURL(/target=self/);
    const steps = page.getByRole('region', { name: 'Ba bước của dị ứng' });
    await steps.getByRole('button', { name: 'Tiếp' }).click();
    await steps.getByRole('button', { name: 'Tiếp' }).click();
    await expect(steps.getByRole('heading', { name: /tế bào mast xả histamine/ })).toBeVisible();
    const hiv = page.getByRole('region', { name: 'Số tế bào CD4 sau khi nhiễm HIV' });
    await expect(hiv.getByText(/^Không điều trị, số CD4 tụt nhanh/)).toBeVisible();
    await hiv.getByRole('button', { name: 'Có thuốc kháng virus' }).click();
    await expect(hiv.getByText(/không bao giờ xuống tới ngưỡng AIDS/)).toBeVisible();
    await expect(page).toHaveURL(/art=6/);
  });

  test('myth cards reveal the answer and keep score', async ({ page }) => {
    await page.goto('/vi/biology/immunity/myths/');
    const cards = page.getByRole('region', { name: 'Thẻ hiểu lầm hay sự thật' });
    await expect(cards.getByRole('listitem')).toHaveCount(12);
    const first = cards.getByRole('listitem').first();
    await first.getByRole('button', { name: 'Hiểu lầm' }).click();
    await expect(first.getByText('Bạn đoán đúng.')).toBeVisible();
    await expect(cards.getByText('Đã đoán 1/12 câu, đúng 1.')).toBeVisible();
  });

  test('organ map on the overview page', async ({ page }) => {
    await page.goto('/vi/biology/immunity/');
    const map = page.getByRole('region', { name: 'Bản đồ cơ quan miễn dịch' });
    await expect(map.getByRole('heading', { name: 'Tuỷ xương' })).toBeVisible();
    await map.getByRole('button', { name: 'Tuyến ức' }).click();
    await expect(map.getByRole('heading', { name: 'Tuyến ức' })).toBeVisible();
    await expect(page).toHaveURL(/organ=thymus/);
  });
});

test.describe('Sinh học: cây cảnh và màu lá', () => {
  test('plants page lists the example plants and links to the leaf lab', async ({ page }) => {
    await page.goto('/vi/biology/plants/');
    await expect(page.locator('#plants li[id^="plant-"]')).toHaveCount(30);
    await page.locator('#plant-fittonia').getByRole('link', { name: 'Vì sao lá màu này?' }).click();
    await expect(page).toHaveURL(/\/vi\/biology\/plants\/leaf-colors\/\?plant=fittonia$/);
    const lab = page.getByRole('region', { name: 'Máy quang phổ lá' });
    await expect(lab.getByRole('heading', { name: /Cẩm nhung/ })).toBeVisible();
  });

  test('leaf lab recolours the leaf when a pigment changes', async ({ page }) => {
    await page.goto('/vi/biology/plants/leaf-colors/');
    const lab = page.getByRole('region', { name: 'Máy quang phổ lá' });
    await expect(lab.getByRole('heading', { name: /Trầu bà/ })).toBeVisible();
    const hex = lab.locator('p.font-mono').first();
    const before = await hex.textContent();
    await lab.getByRole('slider').nth(3).fill('1.5'); // anthocyanin
    await expect(hex).not.toHaveText(before ?? '');
    await lab.getByRole('button', { name: 'Về màu của cây' }).click();
    await expect(hex).toHaveText(before ?? '');
  });

  test('mechanism examples open the plant in the lab and predictions explain the answer', async ({
    page,
  }) => {
    await page.goto('/vi/biology/plants/leaf-colors/');
    await page
      .getByRole('button', { name: /Thu hải đường công/ })
      .first()
      .click();
    const lab = page.getByRole('region', { name: 'Máy quang phổ lá' });
    await expect(lab.getByRole('heading', { name: /Thu hải đường công/ })).toBeVisible();
    await page.getByRole('button', { name: 'Có: diệp lục vẫn ở đó, chỉ bị che' }).click();
    await expect(page.getByText('Chính xác.')).toBeVisible();
  });
});

test.describe('Thiên văn: 12 cung hoàng đạo', () => {
  test('sky by date: 1 January is Capricorn but the Sun is in Sagittarius', async ({ page }) => {
    await page.goto('/vi/astronomy/zodiac/?d=01-01');
    const sky = page.getByRole('region', { name: 'Mặt Trời đi qua đâu trong năm' });
    await expect(sky.locator('dd').first()).toHaveText('Nhân Mã');
    await expect(sky.getByText('(khác chòm thật)')).toBeVisible();
    const why = page.getByRole('region', { name: 'Vì sao là 12' });
    await why.getByRole('button', { name: '13 chòm sao thật' }).click();
    await expect(
      why.getByRole('list', { name: 'Bề rộng mỗi chòm dọc hoàng đạo' }).getByRole('listitem')
    ).toHaveCount(13);
  });

  test('precession presets and the birthday checker', async ({ page }) => {
    await page.goto('/vi/astronomy/zodiac/sky-today/');
    const pre = page.getByRole('region', { name: 'Tuế sai: kéo thời gian' });
    await pre.getByRole('button', { name: 'Kim tự tháp Giza' }).click();
    await expect(pre.getByText('Thuban', { exact: true })).toBeVisible();
    await expect(page).toHaveURL(/year=-2560/);
    await pre.getByRole('button', { name: 'Babylon chia 12 cung' }).click();
    await expect(pre.locator('dd').first()).toHaveText('Bạch Dương');
    const bday = page.getByRole('region', { name: 'Ngày sinh của bạn trên bầu trời' });
    await bday.getByLabel('Ngày sinh').fill('2000-12-05');
    await expect(bday.getByText(/chòm Xà Phu, chòm thứ 13/)).toBeVisible();
    await expect(page).toHaveURL(/date=2000-12-05/);
  });
});

test.describe('Thiên văn: chiêm tinh và khoa học', () => {
  test('chance, season, gravity and Forer interactives', async ({ page }) => {
    await page.goto('/vi/astronomy/zodiac/astrology-tests/');
    const chance = page.getByRole('region', { name: 'Mô phỏng đoán mò' });
    await expect(chance.getByText(/từ 29 tới 49 lá/)).toBeVisible();
    await chance.getByRole('button', { name: 'Đoán mò một lượt' }).click();
    await expect(chance.getByText(/Lượt vừa rồi trúng/)).toBeVisible();

    const season = page.getByRole('region', { name: /Tháng sinh có ảnh hưởng thật/ });
    await season.getByRole('button', { name: 'Tháng 11' }).click();
    await expect(season.getByText(/mùa thu ở Bắc bán cầu và mùa xuân ở Nam bán cầu/)).toBeVisible();

    const gravity = page.getByRole('region', { name: /Bác sĩ đỡ đẻ hay Sao Hoả/ });
    await expect(gravity.getByText(/bác sĩ mạnh hơn Sao Hoả khoảng 10/)).toBeVisible();
    await gravity.getByRole('button', { name: 'Lực hút' }).click();
    await expect(gravity.getByText(/Sao Mộc còn mạnh hơn bác sĩ/)).toBeVisible();

    const forer = page.getByRole('region', { name: /Bản mô tả dành riêng cho bạn/ });
    await forer.getByRole('button', { name: 'Sư Tử' }).click();
    await expect(forer.getByRole('listitem')).toHaveCount(12);
    await forer.getByRole('button', { name: '4', exact: true }).click();
    await expect(forer.getByText(/4,30\/5/)).toBeVisible();
  });
});

test.describe('Thiên văn: lịch sử 12 cung', () => {
  test('artefact photos with credits, 12 sign cards and the systems table', async ({ page }) => {
    await page.goto('/vi/astronomy/zodiac/history/');
    await expect(page.getByRole('figure')).toHaveCount(18);
    const dendera = page.getByRole('figure').filter({ hasText: 'Vòng hoàng đạo Dendera' });
    await expect(dendera.getByRole('link', { name: 'CC0' })).toBeVisible();
    const photo = dendera.getByRole('img');
    await photo.scrollIntoViewIfNeeded();
    await expect
      .poll(() => photo.evaluate((el) => (el as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
    const signs = page.getByRole('list', { name: '12 cung: tên gốc và ngày thật' });
    await expect(signs.getByRole('heading', { level: 3 })).toHaveCount(12);
    await expect(signs.getByText('LÚ.ḪUN.GÁ')).toBeVisible();
    await expect(page.getByRole('table').getByRole('rowheader')).toHaveCount(6);
  });

  test('the science timeline groups BCE events and links to the zodiac pages', async ({ page }) => {
    await page.goto('/vi/timeline/');
    await page.getByRole('button', { name: 'Thiên văn', exact: true }).click();
    const century = page.getByRole('region', { name: 'Thế kỷ 5 TCN' });
    await century.getByRole('link', { name: 'Hoàng đạo được chia thành 12 cung' }).click();
    await expect(page).toHaveURL(/\/vi\/astronomy\/zodiac\/history\/$/);
  });
});

test('zodiac quiz is listed with the astronomy tag and starts', async ({ page }) => {
  await page.goto('/vi/learn/');
  await page.getByRole('tab', { name: 'Quiz' }).click();
  const topic = page.getByRole('button', { name: /12 cung hoàng đạo/ });
  await expect(topic).toContainText('Thiên văn');
  await expect(topic).toContainText('21 câu');
  await topic.click();
  await expect(page.getByText(/Câu 1\/10/)).toBeVisible();
});

test('plants and zodiac signs show real, credited photos', async ({ page }) => {
  const loaded = (img: ReturnType<typeof page.locator>) =>
    img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);

  await page.goto('/vi/biology/plants/');
  await expect(page.locator('#plants li[id^="plant-"] img')).toHaveCount(30);
  const begonia = page.locator('#plant-peacock-begonia');
  await begonia.scrollIntoViewIfNeeded();
  await expect.poll(() => loaded(begonia.locator('img'))).toBe(true);
  await expect(begonia.getByRole('link', { name: 'CC BY-SA 4.0' })).toBeVisible();

  await page.goto('/vi/astronomy/zodiac/');
  const gallery = page.getByRole('list', { name: 'Gương mặt của 12 cung' });
  await expect(gallery.locator('img')).toHaveCount(12);
  await gallery.getByRole('link').first().click();
  await expect(page).toHaveURL(/\/vi\/astronomy\/zodiac\/history\/?#sign-aries$/);
  await expect(page.locator('#sign-aries img')).toHaveCount(2);
});

test('cell, particle and compound pages show real, credited photos', async ({ page }) => {
  for (const [path, file] of [
    ['/vi/biology/immunity/cells/?cell=neutrophil', 'cells/neutrophil-'],
    ['/vi/physics/particle/higgs/', 'particles/higgs-'],
    ['/vi/chemistry/compound/24462/', 'compounds/24462-'],
  ] as const) {
    await page.goto(path);
    const img = page.locator(`img[src*="/images/photos/${file}"]`).first();
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
      .toBe(true);
  }
});

test('the leaf factory names the limiting factor and keeps its state in the URL', async ({
  page,
}) => {
  await page.goto('/vi/biology/plants/photosynthesis/');
  const lab = page.getByRole('region', { name: 'Vận hành nhà máy lá' });
  await lab.getByRole('button', { name: 'Ban đêm' }).click();
  await expect(lab.getByText('Lá đang lỗ', { exact: false })).toBeVisible();
  await lab.getByRole('button', { name: 'Nắng nóng 42 °C' }).click();
  await expect(lab.getByText('Làm mát lá sẽ giúp nhiều nhất.')).toBeVisible();
  await expect(page).toHaveURL(/temp=42/);
});

test('plant library filters and the plant doctor suggest causes', async ({ page }) => {
  await page.goto('/vi/biology/plants/');
  await page.getByRole('combobox', { name: 'Bình', exact: true }).selectOption('closed');
  await expect(page).toHaveURL(/terrarium=closed/);
  await expect(page.locator('#plant-fittonia')).toBeVisible();
  await expect(page.locator('#plant-echeveria')).toHaveCount(0);

  await page.goto('/vi/biology/plants/care/');
  const doctor = page.getByRole('region', { name: 'Bác sĩ cây' });
  await doctor.getByLabel('Cây rũ xuống').check();
  await doctor.getByLabel('Đất ướt lâu ngày').check();
  await expect(doctor.getByRole('listitem').first()).toContainText('Úng nước');
  await expect(page).toHaveURL(/clues=/);
});

test('terrarium simulation warns about heat and the builder flags mismatches', async ({ page }) => {
  await page.goto('/vi/biology/plants/terrarium/?light=1200');
  const lab = page.getByRole('region', { name: 'Bình cây trong 7 ngày' });
  await expect(lab.getByText(/Quá nóng/)).toBeVisible();
  const builder = page.getByRole('region', { name: 'Tự dựng bình' });
  await builder.getByRole('button', { name: 'Sen đá' }).click();
  await expect(builder.getByText('Sen đá nên trồng trong chậu riêng.')).toBeVisible();
  await expect(page).toHaveURL(/plants=echeveria/);
});

test('physics labs: single particles build up and quarks make a proton', async ({ page }) => {
  await page.goto('/vi/physics/quantum/');
  const slit = page.getByRole('region', { name: 'Khe Young, từng hạt một' });
  await slit.getByRole('button', { name: 'Bắn 100 hạt' }).click();
  await expect(slit.getByText('100/5000 hạt')).toBeVisible();

  await page.goto('/vi/physics/hadrons/?quarks=up,up,down');
  const builder = page.getByRole('region', { name: 'Dựng hạt từ quark' });
  await expect(builder.getByText('Baryon: ba quark')).toBeVisible();
  await expect(builder.getByText('Điện tích: +1 e')).toBeVisible();
  await expect(builder.getByText(/Proton \(p\)/)).toBeVisible();
});

test('the Higgs page filters real CMS events', async ({ page }) => {
  await page.goto('/vi/physics/higgs/');
  const lab = page.getByRole('region', { name: '278 sự kiện bốn lepton' });
  await expect(lab.getByText(/trên tổng số 278 sự kiện/)).toBeVisible();
  await lab.getByRole('button', { name: '2012' }).click();
  await expect(lab.getByText(/trên tổng số 38 sự kiện/)).toBeVisible();
  await lab.getByRole('button', { name: 'Hiện khối lượng Z và Higgs' }).click();
  await expect(lab.getByText('Higgs (125,2 GeV)')).toBeVisible();
});

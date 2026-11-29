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
    await expect(page.locator('#plants li[id^="plant-"]')).toHaveCount(12);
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

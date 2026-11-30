// Tải các sự kiện ứng viên Higgs → 4 lepton từ dữ liệu mở của CMS (CERN Open Data, bản ghi 5200, CC0) và
// ghi data/cms-four-lepton.json. Kết quả được commit; chỉ chạy lại khi cần (cần mạng):
//   pnpm --filter @science/physics cms
// Dừng nếu giấy phép đổi, hoặc khối lượng tính lại từ bốn lepton lệch cột M quá 0,01 GeV.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const RECORD = 'https://opendata.cern.ch';
const CHANNELS = ['4mu', '2e2mu', '4e'];
const YEARS = [2011, 2012];
const OUT = join(import.meta.dirname, '..', 'data');

async function get(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'science-site-build/1.0' },
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  return res;
}

const { metadata } = await (await get(`${RECORD}/api/records/5200`)).json();
if (metadata.license?.attribution !== 'CC0-1.0')
  throw new Error(`Giấy phép đã đổi: ${JSON.stringify(metadata.license)}`);

const events = [];
for (const year of YEARS)
  for (const channel of CHANNELS) {
    const text = await (await get(`${RECORD}/record/5200/files/${channel}_${year}.csv`)).text();
    const [head, ...lines] = text.trim().split(/\r?\n/);
    const cols = head.split(',').map((c) => c.trim());
    for (const line of lines) {
      const cells = line.split(',').map(Number);
      const row = Object.fromEntries(cols.map((c, i) => [c, cells[i]]));
      const sum = (key) => [1, 2, 3, 4].reduce((s, i) => s + row[`${key}${i}`], 0);
      const m = Math.sqrt(sum('E') ** 2 - sum('px') ** 2 - sum('py') ** 2 - sum('pz') ** 2);
      if (!(Math.abs(m - row.M) < 0.01))
        throw new Error(`${channel} ${year}, sự kiện ${row.Event}: M = ${row.M}, tính lại ${m}`);
      events.push({ mass: Number(row.M.toFixed(2)), channel, year });
    }
  }
await mkdir(OUT, { recursive: true });
await writeFile(
  join(OUT, 'cms-four-lepton.json'),
  `[\n${events.map((e) => `  ${JSON.stringify(e)}`).join(',\n')}\n]\n`
);
console.log(`✓ ${events.length} sự kiện`);

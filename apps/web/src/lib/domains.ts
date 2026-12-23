/**
 * Các mảng khoa học của site và điều hướng của từng mảng. Đây là nơi duy nhất cần sửa khi thêm mảng
 * mới (sinh học, thiên văn…): thêm một mục vào DOMAINS, tạo thư mục `app/[locale]/<id>/` (có layout
 * đặt data-domain), thêm màu nhấn trong globals.css và chuỗi `domains.<id>` / `nav.*` trong messages.
 */
export type DomainId = 'chemistry' | 'physics' | 'biology' | 'astronomy';

export interface NavItem {
  /** Đường dẫn sau mã ngôn ngữ, không có "/" cuối (vd. "/chemistry/lab") */
  href: string;
  /** Khoá chuỗi trong namespace `nav` */
  key: string;
  /** Hiện thẳng trên header ở màn rộng; còn lại nằm trong mục "Thêm" */
  primary?: boolean;
}

export interface Domain {
  id: DomainId;
  href: string;
  nav: NavItem[];
}

export const DOMAINS: readonly Domain[] = [
  {
    id: 'chemistry',
    href: '/chemistry',
    nav: [
      { href: '/chemistry', key: 'table', primary: true },
      { href: '/chemistry/compound', key: 'compounds', primary: true },
      { href: '/chemistry/lab', key: 'lab', primary: true },
      { href: '/chemistry/tools', key: 'tools' },
      { href: '/chemistry/compare', key: 'compare' },
      { href: '/chemistry/builder', key: 'builder' },
    ],
  },
  {
    id: 'physics',
    href: '/physics',
    nav: [
      { href: '/physics', key: 'physicsHome', primary: true },
      { href: '/physics/particles', key: 'particles', primary: true },
      { href: '/physics/quantum', key: 'quantum', primary: true },
      { href: '/physics/hadrons', key: 'hadrons' },
      { href: '/physics/higgs', key: 'higgs' },
    ],
  },
  {
    id: 'biology',
    href: '/biology',
    nav: [
      { href: '/biology', key: 'biologyHome', primary: true },
      { href: '/biology/immunity', key: 'immunity', primary: true },
      { href: '/biology/immunity/cells', key: 'immuneCells' },
      { href: '/biology/immunity/memory', key: 'immuneMemory' },
      { href: '/biology/immunity/antibodies', key: 'antibodies' },
      { href: '/biology/immunity/herd', key: 'herd' },
      { href: '/biology/immunity/blood-types', key: 'bloodTypes' },
      { href: '/biology/immunity/disorders', key: 'disorders' },
      { href: '/biology/immunity/myths', key: 'myths' },
      { href: '/biology/plants', key: 'plants', primary: true },
      { href: '/biology/plants/leaf-colors', key: 'leafColors' },
      { href: '/biology/plants/photosynthesis', key: 'photosynthesis' },
      { href: '/biology/plants/care', key: 'plantCare' },
      { href: '/biology/plants/terrarium', key: 'terrarium' },
    ],
  },
  {
    id: 'astronomy',
    href: '/astronomy',
    nav: [
      { href: '/astronomy', key: 'astronomyHome', primary: true },
      { href: '/astronomy/solar-system', key: 'solarSystem', primary: true },
      { href: '/astronomy/milky-way', key: 'milkyWay', primary: true },
      { href: '/astronomy/eclipses', key: 'eclipses' },
      { href: '/astronomy/zodiac', key: 'zodiac', primary: true },
      { href: '/astronomy/zodiac/history', key: 'zodiacHistory' },
      { href: '/astronomy/zodiac/sky-today', key: 'zodiacSky' },
      { href: '/astronomy/zodiac/astrology-tests', key: 'zodiacTests' },
    ],
  },
];

/** Trang dùng chung cho mọi mảng */
export const SHARED_NAV: readonly NavItem[] = [
  { href: '/learn', key: 'learn', primary: true },
  { href: '/lessons', key: 'lessons', primary: true },
  { href: '/timeline', key: 'timeline', primary: true },
];

export const DOMAIN_BY_ID: ReadonlyMap<DomainId, Domain> = new Map(DOMAINS.map((d) => [d.id, d]));

/** Mảng chứa đường dẫn (đã bỏ mã ngôn ngữ), hoặc null với trang chủ và trang dùng chung */
export function domainOf(pathname: string): Domain | null {
  return DOMAINS.find((d) => pathname === d.href || pathname.startsWith(`${d.href}/`)) ?? null;
}

/**
 * Mục điều hướng có đang được mở không. Trang gốc của một mảng ("/chemistry") chỉ khớp đúng nó,
 * để "Bảng tuần hoàn" không sáng lên khi đang ở "/chemistry/lab".
 */
export function isActiveHref(pathname: string, href: string): boolean {
  const p = pathname.replace(/\/$/, '') || '/';
  if (href === '/' || DOMAINS.some((d) => d.href === href)) return p === href;
  return p === href || p.startsWith(`${href}/`);
}

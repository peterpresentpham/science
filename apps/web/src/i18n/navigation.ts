import { createNavigation } from 'next-intl/navigation';
import { type ComponentProps, createElement } from 'react';

import { routing } from './routing';

const nav = createNavigation(routing);
export const { usePathname, useRouter, getPathname } = nav;

/** Khớp `update.page` của <ViewTransition> ở layout gốc */
const PAGE_TRANSITION = ['page'];

/** Link nội bộ: gắn kiểu `page` để chỉ việc chuyển trang bằng link mới có hiệu ứng mờ dần. */
export function Link(props: ComponentProps<typeof nav.Link>) {
  return createElement(nav.Link, { transitionTypes: PAGE_TRANSITION, ...props });
}

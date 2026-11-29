'use client';

import type { ReactNode } from 'react';

import { usePathname } from '@/i18n/navigation';
import { domainOf } from '@/lib/domains';

/**
 * Đặt data-domain theo đường dẫn để màu nhấn (--accent) đổi theo mảng khoa học cho cả header,
 * nội dung và footer. Trang được render tĩnh theo từng đường dẫn nên HTML đã có sẵn đúng thuộc tính.
 */
export function DomainScope({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div data-domain={domainOf(pathname)?.id} className="contents">
      {children}
    </div>
  );
}

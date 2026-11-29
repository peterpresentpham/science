import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';

import { clientMessages } from '@/i18n/client-messages';

/** Cấp chuỗi dịch của mảng cho các component client trong mảng (layout gốc không gửi phần này) */
export default async function DomainLayout({ children, params }: LayoutProps<'/[locale]/physics'>) {
  setRequestLocale((await params).locale);
  return (
    <NextIntlClientProvider messages={await clientMessages('physics')}>
      {children}
    </NextIntlClientProvider>
  );
}

import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';

import { clientMessages } from '@/i18n/client-messages';

/** Cấp chuỗi dịch của mảng Thiên văn cho các component client (layout gốc không gửi phần này) */
export default async function DomainLayout({
  children,
  params,
}: LayoutProps<'/[locale]/astronomy'>) {
  setRequestLocale((await params).locale);
  return (
    <NextIntlClientProvider messages={await clientMessages('astronomy')}>
      {children}
    </NextIntlClientProvider>
  );
}

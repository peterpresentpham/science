import { setRequestLocale } from 'next-intl/server';

import { MoreMessages } from '@/components/layout/MoreMessages';
import { messagesAt } from '@/i18n/client-messages';

/** Chuỗi dịch cho component client của mảng Thiên văn */
export default async function SectionLayout({
  children,
  params,
}: LayoutProps<'/[locale]/astronomy'>) {
  setRequestLocale((await params).locale);
  return <MoreMessages messages={await messagesAt('astronomy')}>{children}</MoreMessages>;
}

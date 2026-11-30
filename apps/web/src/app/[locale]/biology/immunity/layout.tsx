import { setRequestLocale } from 'next-intl/server';

import { MoreMessages } from '@/components/layout/MoreMessages';
import { messagesAt } from '@/i18n/client-messages';

/** Chuỗi dịch cho component client của nhánh miễn dịch */
export default async function SectionLayout({
  children,
  params,
}: LayoutProps<'/[locale]/biology/immunity'>) {
  setRequestLocale((await params).locale);
  return <MoreMessages messages={await messagesAt('biology')}>{children}</MoreMessages>;
}

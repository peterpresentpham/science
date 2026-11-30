import { setRequestLocale } from 'next-intl/server';

import { MoreMessages } from '@/components/layout/MoreMessages';
import { messagesAt } from '@/i18n/client-messages';

/** Chuỗi dịch cho component client của nhánh cây cảnh; nhãn câu đoán và thẻ hiểu lầm dùng chung với miễn dịch */
export default async function SectionLayout({
  children,
  params,
}: LayoutProps<'/[locale]/biology/plants'>) {
  setRequestLocale((await params).locale);
  return (
    <MoreMessages messages={await messagesAt('plants', 'biology.journey.predict', 'biology.myths')}>
      {children}
    </MoreMessages>
  );
}

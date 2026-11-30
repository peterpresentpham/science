'use client';

import { NextIntlClientProvider, useLocale, useMessages } from 'next-intl';
import { type ReactNode, useMemo } from 'react';

import { merge, type Messages } from '@/i18n/merge-messages';

/**
 * Thêm chuỗi dịch cho một phần của site. Provider lồng nhau không tự gộp, nên gộp với chuỗi của
 * layout cha ngay ở client để HTML không phải chứa phần dùng chung hai lần.
 */
export function MoreMessages({ messages, children }: { messages: Messages; children: ReactNode }) {
  const parent = useMessages() as Messages;
  const merged = useMemo(() => merge(parent, messages), [parent, messages]);
  return (
    <NextIntlClientProvider locale={useLocale()} messages={merged}>
      {children}
    </NextIntlClientProvider>
  );
}

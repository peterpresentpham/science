import { z } from 'zod';

import { Domain, ElementSymbol, LearningId, learningText as text } from './learning.ts';

export const TimelineEvent = z.object({
  id: LearningId,
  year: z.number().int(),
  title: text(80),
  text: text(300),
  domain: Domain.default('chemistry'),
  elements: z.array(ElementSymbol).default([]),
  kind: z.enum([
    'theory',
    'discovery-method',
    'table',
    'atom-model',
    'industry',
    'naming',
    'immunology',
    'astronomy',
    'botany',
    'modern-physics',
  ]),
  /** Trang trong site nói về mốc này (đường dẫn không có mã ngôn ngữ) */
  page: z
    .string()
    .regex(/^(\/[a-z0-9-]+)+$/)
    .optional(),
  source: z.url(),
});
export type TimelineEvent = z.infer<typeof TimelineEvent>;
export const Timeline = z.array(TimelineEvent).min(40).max(80);
export const defineTimeline = (events: z.input<typeof Timeline>) => events;

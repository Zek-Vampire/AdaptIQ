import type { LearningEventPayload } from '@/types/domain';

import { request } from './client';

/**
 * Learning event capture: POST /events.
 *
 * Only the allowlisted event types in Documents/10_Feature_Specs.docx are sent.
 * Raw keystroke capture is deliberately not implemented.
 */
export const eventsApi = {
  record(payload: LearningEventPayload): Promise<void> {
    return request<void>({ url: '/events', method: 'POST', data: payload });
  },
};

import type { RawEvent } from './event.types.js';

export const mockRawEvent: RawEvent = {
  id: 1,
  timestamp: '2026-01-01T10:00:00+00:00',
  duration: 5,
  data: { app: 'editor', title: 'file' },
};

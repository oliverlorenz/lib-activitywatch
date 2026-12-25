import { describe, expect, it } from 'vitest';
import { EventMapper } from './event.mapper.js';
import { mockRawEvent } from './event.mocks.js';

describe('EventMapper', () => {
  it('maps the timestamp and leaves data untouched', () => {
    const data = { $category: ['a'], some_key: { nested_key: null } };

    const event = EventMapper.fromApiResponse({ ...mockRawEvent, data });

    expect(event.timestamp).toEqual(new Date('2026-01-01T10:00:00Z'));
    expect(event.data).toEqual(data);
  });

  it('defaults a missing duration and a null id', () => {
    const event = EventMapper.fromApiResponse({
      id: null,
      timestamp: mockRawEvent.timestamp,
      data: {},
    });

    expect(event).toMatchObject({ id: undefined, duration: 0 });
  });
});

import { describe, expect, it } from 'vitest';
import { TimeMapper } from './time.mapper.js';

describe('TimeMapper', () => {
  it.each([
    '2026-01-01T10:00:00Z',
    '2026-01-01T10:00:00+00:00',
    '2026-01-01T11:00:00+01:00',
    '2026-01-01T10:00:00',
    '2026-01-01T10:00:00.000000123Z',
  ])('reads %s as the same instant', (timestamp) => {
    expect(TimeMapper.fromApiTimestamp(timestamp).toISOString()).toBe('2026-01-01T10:00:00.000Z');
  });
});

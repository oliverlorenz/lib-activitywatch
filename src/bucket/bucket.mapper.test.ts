import { describe, expect, it } from 'vitest';
import { BucketMapper } from './bucket.mapper.js';
import { mockRawBucket } from './bucket.mocks.js';

describe('BucketMapper', () => {
  it('maps the timestamps to dates', () => {
    const bucket = BucketMapper.fromApiResponse({
      ...mockRawBucket,
      last_updated: '2026-01-02T00:00:00Z',
    });

    expect(bucket.lastUpdated).toEqual(new Date('2026-01-02T00:00:00Z'));
    expect(bucket.created).toEqual(new Date('2026-01-01T10:00:00Z'));
  });
});

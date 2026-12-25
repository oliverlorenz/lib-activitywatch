import { beforeEach, describe, expect, it } from 'vitest';
import { mockReset } from 'vitest-mock-extended';
import { mockQueryService } from '../query/query.mocks.js';
import { ActivityService } from './activity.service.js';

describe('ActivityService', () => {
  const service = ActivityService.createInstance(mockQueryService);
  const options = { windowBucketId: 'w', afkBucketId: 'a', timeperiods: [] };

  beforeEach(() => {
    mockReset(mockQueryService);
  });

  it('returns the duration per app for each period', async () => {
    mockQueryService.runQuery.mockResolvedValue([[{ duration: 5, data: { app: 'editor' } }]]);

    await expect(service.getActiveTimeByAppOrFail(options)).resolves.toEqual([
      [{ app: 'editor', duration: 5 }],
    ]);
    expect(mockQueryService.runQuery.mock.calls[0]?.[1]).toContain(
      'window = flood(query_bucket("w"));',
    );
  });

  it('rejects bucket ids that would break out of the query', async () => {
    await expect(service.getActiveTimeByApp({ ...options, afkBucketId: 'a");' })).rejects.toThrow(
      'cannot be used in a query',
    );
  });

  it('getActiveTimeByAppOrFail throws on an empty response', async () => {
    mockQueryService.runQuery.mockResolvedValue(undefined);

    await expect(service.getActiveTimeByAppOrFail(options)).rejects.toThrow('empty response');
  });
});

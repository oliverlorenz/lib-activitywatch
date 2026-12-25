import { beforeEach, describe, expect, it } from 'vitest';
import { mockReset } from 'vitest-mock-extended';
import { mockHttpService } from '../http/http.mocks.js';
import { QueryService } from './query.service.js';

describe('QueryService', () => {
  const service = QueryService.createInstance(mockHttpService);
  const period = {
    start: new Date('2026-01-01T00:00:00Z'),
    end: new Date('2026-01-02T00:00:00Z'),
  };

  beforeEach(() => {
    mockReset(mockHttpService);
  });

  it('serializes the time periods', async () => {
    mockHttpService.send.mockResolvedValue({ status: 200, body: [1] });

    await expect(service.runQueryOrFail([period], ['RETURN = 1;'])).resolves.toEqual([1]);
    expect(mockHttpService.send).toHaveBeenCalledWith({
      method: 'POST',
      path: '/query/',
      body: {
        timeperiods: ['2026-01-01T00:00:00.000Z/2026-01-02T00:00:00.000Z'],
        query: ['RETURN = 1;'],
      },
    });
  });

  it('runQueryOrFail throws on an empty response', async () => {
    mockHttpService.send.mockResolvedValue({ status: 200, body: undefined });

    await expect(service.runQueryOrFail([period], [])).rejects.toThrow('empty response');
  });
});

import { describe, expect, it, vi } from 'vitest';
import { ActivityWatchClient } from './activity-watch-client.js';

describe('ActivityWatchClient', () => {
  it('passes its options to the services', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response('null'));
    const client = ActivityWatchClient.createInstance({
      baseUrl: 'http://host:1',
      fetch: fetchMock,
    });

    await client.serverInfo.getInfo();

    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://host:1/api/0/info');
  });
});

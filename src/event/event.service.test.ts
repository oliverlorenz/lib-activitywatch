import { beforeEach, describe, expect, it } from 'vitest';
import { mockReset } from 'vitest-mock-extended';
import { mockHttpService } from '../http/http.mocks.js';
import { mockRawEvent } from './event.mocks.js';
import { EventService } from './event.service.js';

const service = EventService.createInstance(mockHttpService);

beforeEach(() => {
  mockReset(mockHttpService);
});

describe('EventService reading', () => {
  const start = new Date('2026-01-01T00:00:00Z');

  it('passes the range and limit', async () => {
    mockHttpService.findResource.mockResolvedValue([mockRawEvent]);

    const events = await service.getEventsOrFail('b', { start, end: start, limit: 1 });

    expect(events).toHaveLength(1);
    expect(mockHttpService.findResource).toHaveBeenCalledWith('/buckets/b/events', {
      start: start.toISOString(),
      end: start.toISOString(),
      limit: 1,
    });
  });

  it('gets a single event', async () => {
    mockHttpService.findResource.mockResolvedValue(mockRawEvent);

    await expect(service.getEventOrFail('b', 1)).resolves.toMatchObject({ id: 1 });
  });

  it('counts events', async () => {
    mockHttpService.findResource.mockResolvedValue(0);

    await expect(service.countEventsOrFail('b', { start, end: start })).resolves.toBe(0);
  });

  it('returns undefined for unknown resources', async () => {
    await expect(service.getEvents('b')).resolves.toBeUndefined();
    await expect(service.getEvent('b', 1)).resolves.toBeUndefined();
    await expect(service.countEvents('b')).resolves.toBeUndefined();
  });

  it('OrFail variants throw for unknown resources', async () => {
    await expect(service.getEventsOrFail('b')).rejects.toThrow("Bucket 'b' not found");
    await expect(service.getEventOrFail('b', 1)).rejects.toThrow('Event 1 not found');
    await expect(service.countEventsOrFail('b')).rejects.toThrow("Bucket 'b' not found");
  });
});

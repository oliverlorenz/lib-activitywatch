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

describe('EventService writing', () => {
  const event = { timestamp: new Date('2026-01-01T10:00:00Z'), data: { a: 1 } };
  const body = { timestamp: '2026-01-01T10:00:00.000Z', duration: 0, data: { a: 1 } };
  const answer = (status: number, responseBody?: unknown): void => {
    mockHttpService.send.mockResolvedValue({ status, body: responseBody });
  };

  it('inserts events as a list', async () => {
    answer(200);

    await service.insertEventsOrFail('b', [event]);

    expect(mockHttpService.send).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/buckets/b/events', body: [body] }),
    );
  });

  it('replaces events by id', async () => {
    answer(200);

    await service.replaceEventsOrFail('b', [{ ...event, id: 7 }]);

    expect(mockHttpService.send).toHaveBeenCalledWith(
      expect.objectContaining({ body: [{ id: 7, ...body }] }),
    );
  });

  it.each(['.', '..'])('rejects bucket id %s for events and heartbeats', async (id) => {
    await expect(service.getEvents(id)).rejects.toThrow('Bucket id');
    await expect(service.heartbeatOrFail(id, event, { pulsetime: 60 })).rejects.toThrow(
      'Bucket id',
    );
    expect(mockHttpService.findResource).not.toHaveBeenCalled();
    expect(mockHttpService.send).not.toHaveBeenCalled();
  });

  it('sends a heartbeat with its pulsetime', async () => {
    answer(200, mockRawEvent);

    await expect(service.heartbeatOrFail('b', event, { pulsetime: 60 })).resolves.toMatchObject({
      id: 1,
    });
    expect(mockHttpService.send).toHaveBeenCalledWith(
      expect.objectContaining({ query: { pulsetime: 60 }, body }),
    );
  });

  it('deletes one or many events', async () => {
    answer(200, 2);

    await expect(service.deleteEventOrFail('b', 1)).resolves.toBeUndefined();
    await expect(service.deleteEventsOrFail('b', [1, 2])).resolves.toBe(2);
  });

  it('returns undefined for a missing bucket', async () => {
    answer(404);

    await expect(service.insertEvents('b', [event])).resolves.toBeUndefined();
    await expect(service.replaceEvents('b', [])).resolves.toBeUndefined();
    await expect(service.heartbeat('b', event, { pulsetime: 1 })).resolves.toBeUndefined();
    await expect(service.deleteEvent('b', 1)).resolves.toBeUndefined();
    await expect(service.deleteEvents('b', [1])).resolves.toBeUndefined();
  });

  it('OrFail variants throw for a missing bucket', async () => {
    answer(404);
    const message = "Bucket 'b' not found";

    await expect(service.insertEventsOrFail('b', [event])).rejects.toThrow(message);
    await expect(service.replaceEventsOrFail('b', [])).rejects.toThrow(message);
    await expect(service.heartbeatOrFail('b', event, { pulsetime: 1 })).rejects.toThrow(message);
    await expect(service.deleteEventOrFail('b', 1)).rejects.toThrow(message);
    await expect(service.deleteEventsOrFail('b', [1])).rejects.toThrow(message);
  });
});

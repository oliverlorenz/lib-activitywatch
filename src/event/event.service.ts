import type { HttpService } from '../http/index.js';
import { EventMapper } from './event.mapper.js';
import type { Event, EventData, EventRange, GetEventsOptions, RawEvent } from './event.types.js';

export class EventService {
  public static createInstance(http: HttpService): EventService {
    return new EventService(http);
  }

  constructor(private readonly http: HttpService) {}

  public async getEvents<TData extends object = EventData>(
    bucketId: string,
    options: GetEventsOptions = {},
  ): Promise<Event<TData>[] | undefined> {
    const raw = await this.http.findResource(this.buildPath(bucketId), {
      start: options.start?.toISOString(),
      end: options.end?.toISOString(),
      limit: options.limit,
    });
    if (raw === undefined) return undefined;
    return (raw as RawEvent[]).map((event) => EventMapper.fromApiResponse<TData>(event));
  }

  public async getEventsOrFail<TData extends object = EventData>(
    bucketId: string,
    options: GetEventsOptions = {},
  ): Promise<Event<TData>[]> {
    const events = await this.getEvents<TData>(bucketId, options);
    if (events === undefined) throw new Error(`Bucket '${bucketId}' not found`);
    return events;
  }

  public async getEvent<TData extends object = EventData>(
    bucketId: string,
    eventId: number,
  ): Promise<Event<TData> | undefined> {
    const raw = await this.http.findResource(`${this.buildPath(bucketId)}/${String(eventId)}`);
    if (raw === undefined) return undefined;
    return EventMapper.fromApiResponse<TData>(raw as RawEvent);
  }

  public async getEventOrFail<TData extends object = EventData>(
    bucketId: string,
    eventId: number,
  ): Promise<Event<TData>> {
    const event = await this.getEvent<TData>(bucketId, eventId);
    if (event === undefined) {
      throw new Error(`Event ${String(eventId)} not found in bucket '${bucketId}'`);
    }
    return event;
  }

  public async countEvents(bucketId: string, range: EventRange = {}): Promise<number | undefined> {
    const raw = await this.http.findResource(`${this.buildPath(bucketId)}/count`, {
      start: range.start?.toISOString(),
      end: range.end?.toISOString(),
    });
    return raw as number | undefined;
  }

  public async countEventsOrFail(bucketId: string, range: EventRange = {}): Promise<number> {
    const count = await this.countEvents(bucketId, range);
    if (count === undefined) throw new Error(`Bucket '${bucketId}' not found`);
    return count;
  }

  private buildPath(bucketId: string): string {
    return `/buckets/${encodeURIComponent(bucketId)}/events`;
  }
}

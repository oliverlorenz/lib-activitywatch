import type { HttpService } from '../http/index.js';
import { encodePathSegment } from '../path/index.js';
import { EventMapper } from './event.mapper.js';
import type {
  Event,
  EventData,
  EventRange,
  GetEventsOptions,
  HeartbeatOptions,
  NewEvent,
  RawEvent,
} from './event.types.js';

const NOT_FOUND = 404;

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

  public async insertEvents<TData extends object = EventData>(
    bucketId: string,
    events: NewEvent<TData>[],
  ): Promise<true | undefined> {
    return this.postEvents(
      bucketId,
      events.map((event) => this.toRequestBody(event)),
    );
  }

  public async insertEventsOrFail<TData extends object = EventData>(
    bucketId: string,
    events: NewEvent<TData>[],
  ): Promise<void> {
    const inserted = await this.insertEvents(bucketId, events);
    if (inserted === undefined) throw new Error(`Bucket '${bucketId}' not found`);
  }

  public async replaceEvents<TData extends object = EventData>(
    bucketId: string,
    events: (NewEvent<TData> & { id: number })[],
  ): Promise<true | undefined> {
    return this.postEvents(
      bucketId,
      events.map((event) => ({ id: event.id, ...this.toRequestBody(event) })),
    );
  }

  public async replaceEventsOrFail<TData extends object = EventData>(
    bucketId: string,
    events: (NewEvent<TData> & { id: number })[],
  ): Promise<void> {
    const replaced = await this.replaceEvents(bucketId, events);
    if (replaced === undefined) throw new Error(`Bucket '${bucketId}' not found`);
  }

  public async heartbeat<TData extends object = EventData>(
    bucketId: string,
    event: NewEvent<TData>,
    options: HeartbeatOptions,
  ): Promise<Event<TData> | undefined> {
    const response = await this.http.send({
      method: 'POST',
      path: `/buckets/${encodePathSegment(bucketId, 'Bucket id')}/heartbeat`,
      query: { pulsetime: options.pulsetime },
      body: this.toRequestBody(event),
      acceptedStatuses: [NOT_FOUND],
    });
    if (response.status === NOT_FOUND) return undefined;
    return EventMapper.fromApiResponse<TData>(response.body as RawEvent);
  }

  public async heartbeatOrFail<TData extends object = EventData>(
    bucketId: string,
    event: NewEvent<TData>,
    options: HeartbeatOptions,
  ): Promise<Event<TData>> {
    const result = await this.heartbeat<TData>(bucketId, event, options);
    if (result === undefined) throw new Error(`Bucket '${bucketId}' not found`);
    return result;
  }

  public async deleteEvent(bucketId: string, eventId: number): Promise<true | undefined> {
    const response = await this.http.send({
      method: 'DELETE',
      path: `${this.buildPath(bucketId)}/${String(eventId)}`,
      acceptedStatuses: [NOT_FOUND],
    });
    return response.status === NOT_FOUND ? undefined : true;
  }

  public async deleteEventOrFail(bucketId: string, eventId: number): Promise<void> {
    const deleted = await this.deleteEvent(bucketId, eventId);
    if (deleted === undefined) throw new Error(`Bucket '${bucketId}' not found`);
  }

  public async deleteEvents(bucketId: string, eventIds: number[]): Promise<number | undefined> {
    const response = await this.http.send({
      method: 'POST',
      path: `${this.buildPath(bucketId)}/delete`,
      body: { ids: eventIds },
      acceptedStatuses: [NOT_FOUND],
    });
    return response.status === NOT_FOUND ? undefined : (response.body as number);
  }

  public async deleteEventsOrFail(bucketId: string, eventIds: number[]): Promise<number> {
    const count = await this.deleteEvents(bucketId, eventIds);
    if (count === undefined) throw new Error(`Bucket '${bucketId}' not found`);
    return count;
  }

  private async postEvents(bucketId: string, body: unknown[]): Promise<true | undefined> {
    const response = await this.http.send({
      method: 'POST',
      path: this.buildPath(bucketId),
      body,
      acceptedStatuses: [NOT_FOUND],
    });
    return response.status === NOT_FOUND ? undefined : true;
  }

  private toRequestBody(event: NewEvent<object>): RawEvent {
    return {
      timestamp: event.timestamp.toISOString(),
      duration: event.duration ?? 0,
      data: event.data,
    };
  }

  private buildPath(bucketId: string): string {
    return `/buckets/${encodePathSegment(bucketId, 'Bucket id')}/events`;
  }
}

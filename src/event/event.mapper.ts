import { TimeMapper } from '../time/index.js';
import type { Event, EventData, RawEvent } from './event.types.js';

export class EventMapper {
  public static fromApiResponse<TData extends object = EventData>(raw: RawEvent): Event<TData> {
    return {
      id: raw.id ?? undefined,
      timestamp: TimeMapper.fromApiTimestamp(raw.timestamp),
      duration: raw.duration ?? 0,
      data: raw.data as TData,
    };
  }
}

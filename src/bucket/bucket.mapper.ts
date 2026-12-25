import { TimeMapper } from '../time/index.js';
import type { Bucket, RawBucket } from './bucket.types.js';

export class BucketMapper {
  public static fromApiResponse(raw: RawBucket): Bucket {
    return {
      id: raw.id,
      name: raw.name ?? undefined,
      type: raw.type,
      client: raw.client,
      hostname: raw.hostname,
      created: TimeMapper.fromApiTimestamp(raw.created),
      lastUpdated:
        typeof raw.last_updated === 'string'
          ? TimeMapper.fromApiTimestamp(raw.last_updated)
          : undefined,
      data: raw.data ?? {},
    };
  }
}

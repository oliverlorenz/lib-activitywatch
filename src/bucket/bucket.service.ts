import type { HttpService } from '../http/index.js';
import { encodePathSegment } from '../path/index.js';
import { BucketMapper } from './bucket.mapper.js';
import type { Bucket, EnsureBucketResult, NewBucket, RawBucket } from './bucket.types.js';

const NOT_MODIFIED = 304;
const NOT_FOUND = 404;

export class BucketService {
  public static createInstance(http: HttpService): BucketService {
    return new BucketService(http);
  }

  constructor(private readonly http: HttpService) {}

  public async getBuckets(): Promise<Bucket[] | undefined> {
    const raw = await this.http.findResource('/buckets/');
    if (raw === undefined) return undefined;
    return Object.values(raw as Record<string, RawBucket>).map((bucket) =>
      BucketMapper.fromApiResponse(bucket),
    );
  }

  public async getBucketsOrFail(): Promise<Bucket[]> {
    const buckets = await this.getBuckets();
    if (buckets === undefined) throw new Error('Failed to get buckets');
    return buckets;
  }

  public async getBucket(bucketId: string): Promise<Bucket | undefined> {
    const raw = await this.http.findResource(this.buildPath(bucketId));
    if (raw === undefined) return undefined;
    return BucketMapper.fromApiResponse(raw as RawBucket);
  }

  public async getBucketOrFail(bucketId: string): Promise<Bucket> {
    const bucket = await this.getBucket(bucketId);
    if (bucket === undefined) throw new Error(`Bucket '${bucketId}' not found`);
    return bucket;
  }

  public async ensureBucket(bucketId: string, bucket: NewBucket): Promise<EnsureBucketResult> {
    const response = await this.http.send({
      method: 'POST',
      path: this.buildPath(bucketId),
      body: { client: bucket.client, type: bucket.type, hostname: bucket.hostname },
      acceptedStatuses: [NOT_MODIFIED],
    });
    return { alreadyExisted: response.status === NOT_MODIFIED };
  }

  public async deleteBucket(bucketId: string): Promise<true | undefined> {
    const response = await this.http.send({
      method: 'DELETE',
      path: this.buildPath(bucketId),
      query: { force: 1 },
      acceptedStatuses: [NOT_FOUND],
    });
    return response.status === NOT_FOUND ? undefined : true;
  }

  public async deleteBucketOrFail(bucketId: string): Promise<void> {
    const deleted = await this.deleteBucket(bucketId);
    if (deleted === undefined) throw new Error(`Bucket '${bucketId}' not found`);
  }

  private buildPath(bucketId: string): string {
    return `/buckets/${encodePathSegment(bucketId, 'Bucket id')}`;
  }
}

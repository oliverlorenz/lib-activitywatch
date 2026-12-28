import type { HttpService } from '../http/index.js';
import { encodePathSegment } from '../path/index.js';
import type { BucketsExport } from './transfer.types.js';

export class TransferService {
  public static createInstance(http: HttpService): TransferService {
    return new TransferService(http);
  }

  constructor(private readonly http: HttpService) {}

  public async exportBucket(bucketId: string): Promise<BucketsExport | undefined> {
    const raw = await this.http.findResource(
      `/buckets/${encodePathSegment(bucketId, 'Bucket id')}/export`,
    );
    return raw as BucketsExport | undefined;
  }

  public async exportBucketOrFail(bucketId: string): Promise<BucketsExport> {
    const result = await this.exportBucket(bucketId);
    if (result === undefined) throw new Error(`Bucket '${bucketId}' not found`);
    return result;
  }

  public async exportAll(): Promise<BucketsExport | undefined> {
    const raw = await this.http.findResource('/export');
    return raw as BucketsExport | undefined;
  }

  public async exportAllOrFail(): Promise<BucketsExport> {
    const result = await this.exportAll();
    if (result === undefined) throw new Error('Failed to export buckets');
    return result;
  }

  public async importBuckets(data: BucketsExport): Promise<void> {
    await this.http.send({ method: 'POST', path: '/import', body: data });
  }
}

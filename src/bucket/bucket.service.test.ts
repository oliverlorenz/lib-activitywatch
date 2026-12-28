import { beforeEach, describe, expect, it } from 'vitest';
import { mockReset } from 'vitest-mock-extended';
import { mockHttpService } from '../http/http.mocks.js';
import { mockRawBucket } from './bucket.mocks.js';
import { BucketService } from './bucket.service.js';

describe('BucketService', () => {
  const service = BucketService.createInstance(mockHttpService);

  beforeEach(() => {
    mockReset(mockHttpService);
  });

  it.each(['.', '..'])('rejects bucket id %s before reading or deleting', async (id) => {
    await expect(service.getBucket(id)).rejects.toThrow('Bucket id');
    await expect(service.deleteBucketOrFail(id)).rejects.toThrow('Bucket id');
    expect(mockHttpService.findResource).not.toHaveBeenCalled();
    expect(mockHttpService.send).not.toHaveBeenCalled();
  });

  it('preserves dots within a bucket id', async () => {
    await service.getBucket('host.local');
    expect(mockHttpService.findResource).toHaveBeenCalledWith('/buckets/host.local');
  });

  it('returns all buckets as a list', async () => {
    mockHttpService.findResource.mockResolvedValue({ a: mockRawBucket });

    await expect(service.getBucketsOrFail()).resolves.toMatchObject([
      { id: mockRawBucket.id, name: undefined, data: {} },
    ]);
  });

  it('encodes the bucket id', async () => {
    mockHttpService.findResource.mockResolvedValue(mockRawBucket);

    await service.getBucketOrFail('a/b');

    expect(mockHttpService.findResource).toHaveBeenCalledWith('/buckets/a%2Fb');
  });

  it('returns undefined for unknown resources', async () => {
    await expect(service.getBuckets()).resolves.toBeUndefined();
    await expect(service.getBucket('x')).resolves.toBeUndefined();
  });

  it('OrFail getters throw for unknown resources', async () => {
    await expect(service.getBucketsOrFail()).rejects.toThrow('Failed to get buckets');
    await expect(service.getBucketOrFail('x')).rejects.toThrow("Bucket 'x' not found");
  });

  it.each([
    [200, false],
    [304, true],
  ])('ensureBucket with status %i', async (status, alreadyExisted) => {
    mockHttpService.send.mockResolvedValue({ status, body: undefined });

    await expect(
      service.ensureBucket('x', { type: 't', client: 'c', hostname: 'h' }),
    ).resolves.toEqual({ alreadyExisted });
  });

  it('deletes a bucket', async () => {
    mockHttpService.send.mockResolvedValue({ status: 200, body: undefined });

    await expect(service.deleteBucketOrFail('x')).resolves.toBeUndefined();
  });

  it('reports a missing bucket on delete', async () => {
    mockHttpService.send.mockResolvedValue({ status: 404, body: undefined });

    await expect(service.deleteBucket('x')).resolves.toBeUndefined();
    await expect(service.deleteBucketOrFail('x')).rejects.toThrow('not found');
  });
});

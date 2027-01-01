import { beforeEach, describe, expect, it } from 'vitest';
import { mockReset } from 'vitest-mock-extended';
import { mockHttpService } from '../http/http.mocks.js';
import { TransferService } from './transfer.service.js';

describe('TransferService', () => {
  const service = TransferService.createInstance(mockHttpService);
  const data = { buckets: { b: { id: 'b' } } };

  beforeEach(() => {
    mockReset(mockHttpService);
  });

  it.each(['.', '..'])('rejects bucket id %s before exporting', async (id) => {
    await expect(service.exportBucket(id)).rejects.toThrow('Bucket id');
    await expect(service.exportBucketOrFail(id)).rejects.toThrow('Bucket id');
    expect(mockHttpService.findResource).not.toHaveBeenCalled();
  });

  it('exports one bucket and all buckets', async () => {
    mockHttpService.findResource.mockResolvedValue(data);

    await expect(service.exportBucketOrFail('b')).resolves.toEqual(data);
    await expect(service.exportAllOrFail()).resolves.toEqual(data);
  });

  it('OrFail variants throw without a result', async () => {
    await expect(service.exportBucketOrFail('b')).rejects.toThrow('not found');
    await expect(service.exportAllOrFail()).rejects.toThrow('Failed to export');
  });

  it('imports buckets unchanged', async () => {
    await service.importBuckets(data);

    expect(mockHttpService.send).toHaveBeenCalledWith({
      method: 'POST',
      path: '/import',
      body: data,
    });
  });
});

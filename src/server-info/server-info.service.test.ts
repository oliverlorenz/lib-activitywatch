import { beforeEach, describe, expect, it } from 'vitest';
import { mockReset } from 'vitest-mock-extended';
import { mockHttpService } from '../http/http.mocks.js';
import { ServerInfoService } from './server-info.service.js';

describe('ServerInfoService', () => {
  const service = ServerInfoService.createInstance(mockHttpService);

  beforeEach(() => {
    mockReset(mockHttpService);
  });

  it('maps the server info to camel case', async () => {
    mockHttpService.findResource.mockResolvedValue({
      hostname: 'h',
      version: 'v',
      testing: true,
      device_id: 'd',
    });

    await expect(service.getInfoOrFail()).resolves.toMatchObject({ deviceId: 'd' });
  });

  it('returns undefined without a response', async () => {
    await expect(service.getInfo()).resolves.toBeUndefined();
  });

  it('getInfoOrFail throws without a response', async () => {
    await expect(service.getInfoOrFail()).rejects.toThrow('Failed to get server info');
  });
});

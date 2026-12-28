import { beforeEach, describe, expect, it } from 'vitest';
import { mockReset } from 'vitest-mock-extended';
import { mockHttpService } from '../http/http.mocks.js';
import { SettingsService } from './settings.service.js';

describe('SettingsService', () => {
  const service = SettingsService.createInstance(mockHttpService);

  beforeEach(() => {
    mockReset(mockHttpService);
  });

  it.each(['.', '..'])('rejects setting key %s before reading or writing', async (key) => {
    await expect(service.getSettingOrFail(key)).rejects.toThrow('Setting key');
    await expect(service.setSetting(key, true)).rejects.toThrow('Setting key');
    expect(mockHttpService.findResource).not.toHaveBeenCalled();
    expect(mockHttpService.send).not.toHaveBeenCalled();
  });

  it('gets all settings and one setting', async () => {
    mockHttpService.findResource.mockResolvedValue({ a: 1 });

    await expect(service.getSettingsOrFail()).resolves.toEqual({ a: 1 });
    await expect(service.getSettingOrFail('k')).resolves.toEqual({ a: 1 });
  });

  it('OrFail variants throw without a value', async () => {
    await expect(service.getSettingsOrFail()).rejects.toThrow('Failed to get settings');
    await expect(service.getSettingOrFail('k')).rejects.toThrow("'k' is not set");
  });

  it('sets a setting', async () => {
    await service.setSetting('a b', false);

    expect(mockHttpService.send).toHaveBeenCalledWith({
      method: 'POST',
      path: '/settings/a%20b',
      body: false,
    });
  });
});

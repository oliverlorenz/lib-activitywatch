import type { HttpService } from '../http/index.js';
import { encodePathSegment } from '../path/index.js';

export class SettingsService {
  public static createInstance(http: HttpService): SettingsService {
    return new SettingsService(http);
  }

  constructor(private readonly http: HttpService) {}

  public async getSettings(): Promise<Record<string, unknown> | undefined> {
    const raw = await this.http.findResource('/settings');
    return raw as Record<string, unknown> | undefined;
  }

  public async getSettingsOrFail(): Promise<Record<string, unknown>> {
    const settings = await this.getSettings();
    if (settings === undefined) throw new Error('Failed to get settings');
    return settings;
  }

  public async getSetting<TValue = unknown>(key: string): Promise<TValue | undefined> {
    const raw = await this.http.findResource(this.buildPath(key));
    return raw as TValue | undefined;
  }

  public async getSettingOrFail<TValue = unknown>(key: string): Promise<TValue> {
    const value = await this.getSetting<TValue>(key);
    if (value === undefined) throw new Error(`Setting '${key}' is not set`);
    return value;
  }

  public async setSetting(key: string, value: unknown): Promise<void> {
    await this.http.send({ method: 'POST', path: this.buildPath(key), body: value });
  }

  private buildPath(key: string): string {
    return `/settings/${encodePathSegment(key, 'Setting key')}`;
  }
}

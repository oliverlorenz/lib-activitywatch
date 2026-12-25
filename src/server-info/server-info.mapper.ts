import type { RawServerInfo, ServerInfo } from './server-info.types.js';

export class ServerInfoMapper {
  public static fromApiResponse(raw: RawServerInfo): ServerInfo {
    return {
      hostname: raw.hostname,
      version: raw.version,
      testing: raw.testing,
      deviceId: raw.device_id,
      profile: raw.profile,
    };
  }
}

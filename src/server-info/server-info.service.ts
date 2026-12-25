import type { HttpService } from '../http/index.js';
import { ServerInfoMapper } from './server-info.mapper.js';
import type { RawServerInfo, ServerInfo } from './server-info.types.js';

export class ServerInfoService {
  public static createInstance(http: HttpService): ServerInfoService {
    return new ServerInfoService(http);
  }

  constructor(private readonly http: HttpService) {}

  public async getInfo(): Promise<ServerInfo | undefined> {
    const raw = await this.http.findResource('/info');
    if (raw === undefined) return undefined;
    return ServerInfoMapper.fromApiResponse(raw as RawServerInfo);
  }

  public async getInfoOrFail(): Promise<ServerInfo> {
    const info = await this.getInfo();
    if (info === undefined) throw new Error('Failed to get server info');
    return info;
  }
}

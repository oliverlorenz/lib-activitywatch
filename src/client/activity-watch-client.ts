import { HttpService, type HttpOptions } from '../http/index.js';
import { ServerInfoService } from '../server-info/index.js';

export class ActivityWatchClient {
  public static createInstance(options: HttpOptions = {}): ActivityWatchClient {
    return new ActivityWatchClient(HttpService.createInstance(options));
  }

  constructor(http: HttpService) {
    this.serverInfo = ServerInfoService.createInstance(http);
  }

  public readonly serverInfo: ServerInfoService;
}

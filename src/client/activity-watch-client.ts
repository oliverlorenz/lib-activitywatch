import { BucketService } from '../bucket/index.js';
import { EventService } from '../event/index.js';
import { QueryService } from '../query/index.js';
import { TransferService } from '../transfer/index.js';
import { SettingsService } from '../settings/index.js';
import { ActivityService } from '../activity/index.js';
import { HttpService, type HttpOptions } from '../http/index.js';
import { ServerInfoService } from '../server-info/index.js';

export class ActivityWatchClient {
  public static createInstance(options: HttpOptions = {}): ActivityWatchClient {
    return new ActivityWatchClient(HttpService.createInstance(options));
  }

  constructor(http: HttpService) {
    this.buckets = BucketService.createInstance(http);
    this.settings = SettingsService.createInstance(http);
    this.transfer = TransferService.createInstance(http);
    this.queries = QueryService.createInstance(http);
    this.activity = ActivityService.createInstance(this.queries);
    this.events = EventService.createInstance(http);
    this.serverInfo = ServerInfoService.createInstance(http);
  }

  public readonly buckets: BucketService;
  public readonly events: EventService;
  public readonly queries: QueryService;
  public readonly transfer: TransferService;
  public readonly settings: SettingsService;
  public readonly activity: ActivityService;
  public readonly serverInfo: ServerInfoService;
}

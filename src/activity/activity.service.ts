import type { QueryService } from '../query/index.js';
import type { ActiveTimeOptions, AppUsage } from './activity.types.js';

type MergedAppEvent = {
  duration: number;
  data: { app: string };
};

export class ActivityService {
  public static createInstance(queries: QueryService): ActivityService {
    return new ActivityService(queries);
  }

  constructor(private readonly queries: QueryService) {}

  public async getActiveTimeByApp(options: ActiveTimeOptions): Promise<AppUsage[][] | undefined> {
    const results = await this.queries.runQuery<MergedAppEvent[]>(
      options.timeperiods,
      this.buildStatements(options),
    );
    return results?.map((events) =>
      events.map((event) => ({ app: event.data.app, duration: event.duration })),
    );
  }

  public async getActiveTimeByAppOrFail(options: ActiveTimeOptions): Promise<AppUsage[][]> {
    const usage = await this.getActiveTimeByApp(options);
    if (usage === undefined) throw new Error('Failed to get active time: empty response');
    return usage;
  }

  private buildStatements(options: ActiveTimeOptions): string[] {
    return [
      `window = flood(query_bucket(${this.quote(options.windowBucketId)}));`,
      `afk = flood(query_bucket(${this.quote(options.afkBucketId)}));`,
      'not_afk = filter_keyvals(afk, "status", ["not-afk"]);',
      'window = filter_period_intersect(window, not_afk);',
      'apps = merge_events_by_keys(window, ["app"]);',
      'RETURN = sort_by_duration(apps);',
    ];
  }

  private quote(bucketId: string): string {
    if (/["\\]/.test(bucketId)) {
      throw new Error(`Bucket id '${bucketId}' cannot be used in a query`);
    }
    return `"${bucketId}"`;
  }
}

import type { HttpService } from '../http/index.js';
import type { Timeperiod } from './query.types.js';

export class QueryService {
  public static createInstance(http: HttpService): QueryService {
    return new QueryService(http);
  }

  constructor(private readonly http: HttpService) {}

  public async runQuery<TResult = unknown>(
    timeperiods: Timeperiod[],
    statements: string[],
  ): Promise<TResult[] | undefined> {
    const response = await this.http.send({
      method: 'POST',
      path: '/query/',
      body: {
        timeperiods: timeperiods.map(
          ({ start, end }) => `${start.toISOString()}/${end.toISOString()}`,
        ),
        query: statements,
      },
    });
    return response.body as TResult[] | undefined;
  }

  public async runQueryOrFail<TResult = unknown>(
    timeperiods: Timeperiod[],
    statements: string[],
  ): Promise<TResult[]> {
    const result = await this.runQuery<TResult>(timeperiods, statements);
    if (result === undefined) throw new Error('Failed to run query: empty response');
    return result;
  }
}

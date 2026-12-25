import { ActivityWatchApiError, ActivityWatchConnectionError } from './http.errors.js';
import type { HttpOptions, HttpRequest, HttpResponse } from './http.types.js';

const DEFAULT_BASE_URL = 'http://localhost:5600';
const DEFAULT_TIMEOUT_MS = 30_000;

export class HttpService {
  public static createInstance(options: HttpOptions = {}): HttpService {
    return new HttpService(options);
  }

  constructor(private readonly options: HttpOptions = {}) {}

  public async send(request: HttpRequest): Promise<HttpResponse> {
    const url = this.buildUrl(request);
    const { status, ok, text } = await this.fetchText(url, request);
    const accepted = ok || (request.acceptedStatuses ?? []).includes(status);
    const body = this.parseBody(text);

    if (!accepted) {
      throw new ActivityWatchApiError(this.describeFailure(request, status, body), status);
    }
    if (ok && text !== '' && body === undefined) {
      throw new ActivityWatchApiError(
        `${request.method} ${request.path} returned a body that is not JSON`,
        status,
      );
    }
    return { status, body };
  }

  public async findResource(path: string, query?: HttpRequest['query']): Promise<unknown> {
    const response = await this.send({
      method: 'GET',
      path,
      query,
      acceptedStatuses: [404],
    });
    if (response.status === 404) return undefined;
    return response.body ?? undefined;
  }

  private buildUrl(request: HttpRequest): string {
    const baseUrl = (this.options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    const url = new URL(`${baseUrl}/api/0${request.path}`);
    for (const [key, value] of Object.entries(request.query ?? {})) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
    return url.toString();
  }

  private async fetchText(
    url: string,
    request: HttpRequest,
  ): Promise<{ status: number; ok: boolean; text: string }> {
    const fetchFunction = this.options.fetch ?? fetch;
    const headers: Record<string, string> = {};
    if (request.body !== undefined) headers['Content-Type'] = 'application/json';
    if (this.options.apiKey !== undefined) {
      headers['Authorization'] = `Bearer ${this.options.apiKey}`;
    }

    try {
      const response = await fetchFunction(url, {
        method: request.method,
        headers,
        body: request.body === undefined ? undefined : JSON.stringify(request.body),
        signal: AbortSignal.timeout(this.options.timeout ?? DEFAULT_TIMEOUT_MS),
      });
      return { status: response.status, ok: response.ok, text: await response.text() };
    } catch (error) {
      throw new ActivityWatchConnectionError(
        `${request.method} ${request.path} did not get a response from ActivityWatch`,
        { cause: error },
      );
    }
  }

  private parseBody(text: string): unknown {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return undefined;
    }
  }

  private describeFailure(request: HttpRequest, status: number, body: unknown): string {
    const prefix = `${request.method} ${request.path} failed with status ${String(status)}`;
    if (typeof body === 'object' && body !== null && 'message' in body) {
      return `${prefix}: ${String(body.message)}`;
    }
    return prefix;
  }
}

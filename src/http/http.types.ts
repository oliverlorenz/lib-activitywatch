export type HttpOptions = {
  baseUrl?: string;
  apiKey?: string;
  timeout?: number;
  fetch?: typeof fetch;
};

export type HttpRequest = {
  method: 'GET' | 'POST' | 'DELETE';
  path: string;
  query?: Record<string, string | number | undefined>;
  body?: unknown;
  acceptedStatuses?: number[];
};

export type HttpResponse = {
  status: number;
  body: unknown;
};

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ActivityWatchApiError, ActivityWatchConnectionError } from './http.errors.js';
import { HttpService } from './http.service.js';

const fetchMock = vi.fn<typeof fetch>();
const respond = (status: number, text: string): void => {
  fetchMock.mockResolvedValue(new Response(text, { status }));
};

describe('HttpService', () => {
  const service = HttpService.createInstance({ fetch: fetchMock });

  beforeEach(() => {
    fetchMock.mockReset();
  });

  it('builds the url below /api/0 and skips undefined query values', async () => {
    respond(200, '{}');

    await service.send({ method: 'GET', path: '/info', query: { a: 1, b: undefined } });

    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://localhost:5600/api/0/info?a=1');
  });

  it('sends the api key and a JSON body', async () => {
    respond(200, '{}');
    const secured = HttpService.createInstance({
      baseUrl: 'http://host:1/',
      apiKey: 'key',
      fetch: fetchMock,
    });

    await secured.send({ method: 'POST', path: '/x', body: { a: 1 } });

    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://host:1/api/0/x');
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      headers: { Authorization: 'Bearer key', 'Content-Type': 'application/json' },
      body: '{"a":1}',
    });
  });

  it('uses the global fetch when none is injected', async () => {
    vi.stubGlobal('fetch', fetchMock);
    respond(200, '1');

    const response = await new HttpService().send({ method: 'GET', path: '/x' });

    expect(response.body).toBe(1);
    vi.unstubAllGlobals();
  });

  it('throws an ActivityWatchApiError with the server message', async () => {
    respond(400, '{"message":"bad query"}');

    const result = service.send({ method: 'GET', path: '/x' });

    await expect(result).rejects.toThrow('GET /x failed with status 400: bad query');
    await expect(result).rejects.toBeInstanceOf(ActivityWatchApiError);
  });

  it('throws with the status when the error body is not JSON', async () => {
    respond(500, '<html>');

    await expect(service.send({ method: 'GET', path: '/x' })).rejects.toThrow(
      'GET /x failed with status 500',
    );
  });

  it('throws when a successful response is not JSON', async () => {
    respond(200, '<html>');

    await expect(service.send({ method: 'GET', path: '/x' })).rejects.toThrow('not JSON');
  });

  it('wraps network and timeout errors', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));

    await expect(service.send({ method: 'GET', path: '/x' })).rejects.toBeInstanceOf(
      ActivityWatchConnectionError,
    );
  });

  it('findResource returns undefined on 404 and on a null body', async () => {
    respond(404, '{"message":"missing"}');
    await expect(service.findResource('/x')).resolves.toBeUndefined();

    respond(200, 'null');
    await expect(service.findResource('/x')).resolves.toBeUndefined();
  });

  it('findResource returns the body', async () => {
    respond(200, '{"a":1}');

    await expect(service.findResource('/x')).resolves.toEqual({ a: 1 });
  });
});

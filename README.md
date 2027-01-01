# lib-activitywatch

TypeScript client for the [ActivityWatch](https://activitywatch.net/) REST API.

## Installation

To install lib-activitywatch, use npm:

```bash
npm install @oliverlorenz/lib-activitywatch
```

## Usage

This package is ESM-only. Use `import`, not `require`. It needs Node >= 22 and has no runtime dependencies.

```typescript
import { ActivityWatchClient } from '@oliverlorenz/lib-activitywatch';

const client = ActivityWatchClient.createInstance();
const info = await client.serverInfo.getInfoOrFail();
```

Methods that use a bucket ID or setting key in a URL reject `.` and `..` before sending a request. Dots within a name such as `host.local` are valid.

### Buckets

```typescript
const buckets = await client.buckets.getBucketsOrFail();
const bucket = await client.buckets.getBucket('aw-watcher-window_myhost');

const { alreadyExisted } = await client.buckets.ensureBucket('aw-watcher-test_myhost', {
  client: 'aw-watcher-test',
  type: 'currentwindow',
  hostname: 'myhost',
});

// deletes the bucket including all its events
await client.buckets.deleteBucketOrFail('aw-watcher-test_myhost');
```

Bucket types are free strings. `lastUpdated` is not reported by every server and endpoint. Timestamps without a UTC offset are read as UTC.

### Reading events

```typescript
import type { CurrentWindowData } from '@oliverlorenz/lib-activitywatch';

const events = await client.events.getEventsOrFail<CurrentWindowData>(
  'aw-watcher-window_myhost',
  { start: new Date('2026-01-01'), end: new Date('2026-01-02'), limit: 100 }
); // newest first

const event = await client.events.getEvent('aw-watcher-window_myhost', 42);
const count = await client.events.countEventsOrFail('aw-watcher-window_myhost');
```

`duration` is in seconds. The content of `data` is passed through unchanged and not validated: the type argument is an assumption you make about the bucket. Data types are provided for `currentwindow` (`CurrentWindowData`), `afkstatus` (`AfkStatusData`), `web.tab.current` (`WebTabData`) and `app.editor.activity` (`EditorActivityData`).

### Writing events

```typescript
const bucketId = 'aw-watcher-test_myhost';

await client.events.insertEventsOrFail(bucketId, [
  { timestamp: new Date(), duration: 60, data: { app: 'editor', title: 'notes' } },
]);
await client.events.replaceEventsOrFail(bucketId, [
  { id: 1, timestamp: new Date(), data: { app: 'editor', title: 'other' } },
]);

await client.events.deleteEventOrFail(bucketId, 1);
const deleted = await client.events.deleteEventsOrFail(bucketId, [2, 3]);
```

Deleting an event that does not exist is not an error. `deleteEvents` accepts at most 10,000 ids and needs a server that supports bulk deletion; on older servers it returns `undefined` or throws.

### Writing a watcher

A watcher sends its current state as heartbeats. The server merges heartbeats with identical `data` into one event if they are at most `pulsetime` seconds apart. Await each heartbeat before sending the next one, the library has no queue.

```typescript
import { setTimeout as sleep } from 'node:timers/promises';
import {
  ActivityWatchClient,
  ActivityWatchConnectionError,
} from '@oliverlorenz/lib-activitywatch';

const client = ActivityWatchClient.createInstance();
const bucketId = 'aw-watcher-test_myhost';
let bucketExists = false;

for (;;) {
  try {
    if (!bucketExists) {
      await client.buckets.ensureBucket(bucketId, {
        client: 'aw-watcher-test',
        type: 'currentwindow',
        hostname: 'myhost',
      });
      bucketExists = true;
    }
    await client.events.heartbeatOrFail(
      bucketId,
      { timestamp: new Date(), data: { app: 'editor', title: 'notes' } },
      { pulsetime: 15 }
    );
  } catch (error) {
    // the server is not running: try again later
    if (!(error instanceof ActivityWatchConnectionError)) throw error;
  }
  await sleep(10_000);
}
```

### Queries

Runs [ActivityWatch queries](https://docs.activitywatch.net/en/latest/examples/working-with-data.html). The result has one entry per time period.

```typescript
const [events] = await client.queries.runQueryOrFail(
  [{ start: new Date('2026-01-01'), end: new Date('2026-01-02') }],
  ['events = query_bucket("aw-watcher-window_myhost");', 'RETURN = events;']
);
```

The result is `unknown` unless you pass a type argument. It is returned as sent by the server: timestamps are strings. Errors in the query throw an `ActivityWatchApiError` with the server's message. Nothing is cached.

### Export and import

```typescript
const backup = await client.transfer.exportAllOrFail();
const one = await client.transfer.exportBucket('aw-watcher-window_myhost');

await client.transfer.importBuckets(backup);
```

The data is the server's export format, unchanged. Importing into an existing bucket differs: `aw-server-rust` merges, `aw-server` (Python) answers with an error.

### Settings

```typescript
await client.settings.setSetting('startOfDay', '04:00');
const startOfDay = await client.settings.getSetting<string>('startOfDay');
const all = await client.settings.getSettingsOrFail();
```

An unset key returns `undefined`. `aw-server` (Python) deletes a key if you set it to a falsy value (`false`, `0`, `''`).

### Active time per app

Time per application while the user was not AFK, longest first, one list per time period. `duration` is in seconds.

```typescript
const [today] = await client.activity.getActiveTimeByAppOrFail({
  windowBucketId: 'aw-watcher-window_myhost',
  afkBucketId: 'aw-watcher-afk_myhost',
  timeperiods: [{ start: new Date('2026-01-01'), end: new Date('2026-01-02') }],
});
```

### Configuration

| Option    | Default                 | Description                                      |
| --------- | ----------------------- | ------------------------------------------------ |
| `baseUrl` | `http://localhost:5600` | Address of the server, without `/api`            |
| `apiKey`  | none                    | Bearer token, only supported by `aw-server-rust` |
| `timeout` | `30000`                 | Timeout per request in milliseconds              |
| `fetch`   | global `fetch`          | Custom `fetch` implementation                    |

Both `aw-server` (Python) and `aw-server-rust` are supported. The library is meant for Node; in browsers the server restricts access through CORS.

### Errors

Methods come in two variants. The base method returns `undefined` if the server does not know the requested resource (`404`). The `OrFail` variant throws instead. All other failures always throw:

- `ActivityWatchApiError`: the server answered with an error. It has the HTTP `status` and the server's message. The two server implementations partly use different status codes (`400` or `422`).
- `ActivityWatchConnectionError`: no answer, for example because the server is not running or the request timed out.

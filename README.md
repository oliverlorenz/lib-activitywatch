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

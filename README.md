# outbreak-info-api

Minimal, dependency-free ES-module client for the Muninn / outbreak.info HTTP
API. Node.js >= 20, no runtime dependencies, no build step.

## Usage

```js
import { OutbreakInfoAPI } from "outbreak-info-api";

const api = new OutbreakInfoAPI("https://api.outbreak.info");

// GET /v1/mutations:countByCollectionDateAndLineage
const rows = await api.mutations.countByCollectionDateAndLineage({
  changeBin: "aa",
  position: 484,
  alt: "K",
  region: "YP_009724390.1_NC_045512.2",
});

console.log(rows); // array of result rows
```

Endpoints are grouped into namespaces mirroring the API's tags: `discovery`,
`samples`, `variants`, `mutations`, `lineages`, `phenotypeMetrics`,
`phenotypeMetricValues`, `annotations`, and `wastewater` (which nests into
`wastewater.lineages` and `wastewater.samples`).

Every method has the signature `fn(params)`. The few endpoints that take no
query parameters keep that shape — they accept and ignore the argument — so
every method on the client looks the same: `api.annotations.effects()`.

## Errors

Calls resolve to the response data and **throw** on failure. A non-2xx response
throws an `Error` carrying the status and the API's own error body:

```js
try {
  const rows = await api.samples.list({ filter: "host = Homo sapiens" });
} catch (err) {
  if (err.status === 400) console.error(err.body); // the API's error payload
  else throw err;                                  // connection, or bad JSON
}
```

| Property | Meaning |
| --- | --- |
| `status` | The HTTP status code. |
| `body` | The parsed JSON error payload, the raw text when it was not JSON, or `null`. |
| `url` | The full URL that was requested. |

The message is `<status> <statusText> from <url>: <body>`, with the body capped
at 200 characters — responses here reach megabytes and should not land whole in
a stack trace. The full body is always on `.body`.

Everything else fails the way the platform does: a connection failure rejects
with `fetch`'s own `TypeError`, and a 2xx body that is not JSON rejects with a
`SyntaxError`.

## Configuration

```js
import { config } from "outbreak-info-api";

config.baseAPIUrl = "http://localhost:8000"; // redirects every call
```

A base URL passed explicitly to `new OutbreakInfoAPI(url)` still wins.

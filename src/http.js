/** Statuses that carry no body by definition, so there is nothing to parse. */
const BODILESS_STATUSES = new Set([204, 205, 304]);

/** Longest error body echoed into a message; bodies here can reach megabytes. */
const MAX_BODY_IN_MESSAGE = 200;

export function buildQuery(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    search.append(key, String(value));
  }
  return search.toString();
}

/** Render a response body for an error message, compactly and truncated. */
function summarizeBody(body) {
  if (body === null || body === undefined) return "";
  const text = typeof body === "string" ? body : JSON.stringify(body);
  if (!text) return "";
  return text.length > MAX_BODY_IN_MESSAGE
    ? `${text.slice(0, MAX_BODY_IN_MESSAGE)}… (${text.length} chars)`
    : text;
}

/**
 * Read a failed response's body: parsed JSON when it parses, else raw text.
 *
 * Text first, deliberately. A `Response` body can only be consumed once, so
 * calling `json()` first and falling back to `text()` collapses every
 * non-JSON error body to `null` — `text()` rejects with "Body is unusable"
 * because the failed `json()` already drained the stream.
 */
async function readErrorBody(response) {
  let text;
  try {
    text = await response.text();
  } catch {
    return null;
  }
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Issue a `GET` against the API and return the parsed JSON body.
 *
 * A non-2xx response throws an `Error` carrying `status`, `body` and `url`.
 * Anything else that goes wrong — a connection failure, a 2xx body that is not
 * JSON — propagates the platform's own error untouched.
 */
export async function request(baseUrl, path, params) {
  const query = buildQuery(params);
  // Trim a single trailing slash from baseUrl so joining is predictable.
  const base = baseUrl.replace(/\/+$/, "");
  const url = `${base}${path}${query ? `?${query}` : ""}`;

  const response = await globalThis.fetch(url, {
    method: "GET",
    headers: { accept: "application/json" },
  });

  if (!response.ok) {
    const body = await readErrorBody(response);
    // statusText is absent over HTTP/2, which has no reason phrase.
    const status = [response.status, response.statusText].filter(Boolean).join(" ");
    const summary = summarizeBody(body);
    const error = new Error(`${status} from ${url}${summary ? `: ${summary}` : ""}`);
    error.status = response.status;
    error.body = body;
    error.url = url;
    throw error;
  }

  // 204/205/304 carry no body by definition, so there is nothing to parse.
  if (BODILESS_STATUSES.has(response.status)) return null;
  return response.json();
}

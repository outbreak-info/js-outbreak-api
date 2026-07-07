export function buildQuery(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    search.append(key, String(value));
  }
  return search.toString();
}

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
    let body;
    try {
      body = await response.json();
    } catch {
      body = await response.text().catch(() => null);
    }
    return { status: response.status, statusText: response.statusText, body };
  }

  return await response.json();
}

<!--
One client method (or one endpoint) per PR.
Title: feat(<namespace>.<method>): <what changed>
  e.g. feat(variants.count): add minAltFreq and maxAltFreq params
-->

## What changed

- **Method:** `namespace.method` <!-- e.g. wastewater.lineages.averageAbundancesByLocation -->
- **Endpoint:** `GET /v1/...`
- **Change:** <!-- new params | new method | removed method (breaking) | docs only -->

<!-- One or two sentences: what callers can do now that they couldn't before. -->

## Muninn reference

<!-- Muninn's api/main.py on master is the source of truth for routes and query keys. -->

- **Muninn commit/PR:** <!-- link the change that added or altered the endpoint -->
- **Params (JS → query key):** <!-- e.g. `minAltFreq` → `min_alt_freq`, `variantsFilter` → `variants_filter` -->

## Checklist

- [ ] Query keys match `api/main.py` on muninn master exactly, including aliases such as `filter`, `variants_filter`, `mutations_filter`
- [ ] JSDoc lists every param as Required/Optional, with its server default, plus the resolved response shape
- [ ] New method: added to its namespace in `src/client.js` and exported, aliased, from `src/index.js`
- [ ] Removed or renamed method/param: marked breaking, `version` bumped in `package.json` and `package-lock.json`
- [ ] `README.md` updated if usage, namespaces or errors changed

## Testing

<!--
Run the client against a live Muninn server (flu or SARS-CoV-2) in Docker:
  docker run --rm -v "$PWD":/app:ro node:20-alpine node <script>
For each new or changed param, check:
  1. baseline call without it → 200
  2. call with it → 200 and the result changes as expected (e.g. fewer rows)
  3. an invalid value → 400/422 (proves the query key reaches the server)
Paste the results below.
-->

- **Dataset:** <!-- flu | SARS-CoV-2 -->
- **Results:**

/**
 * Package-wide configuration. Import and set `config.baseAPIUrl` once to change
 * the default base URL used by the client and all endpoint functions:
 *
 *   import { config } from "outbreak-info-api";
 *   config.baseAPIUrl = "http://localhost:8000";
 *
 * A base URL passed explicitly (e.g. `new OutbreakInfoAPI(url)`) still overrides it.
 */
export const config = {
  baseAPIUrl: "https://api.outbreak.info",
};

import { test } from "node:test";
import assert from "node:assert/strict";

import { OutbreakInfoAPI, config } from "../src/index.js";

test("client uses config.baseAPIUrl as the default base URL", () => {
  config.baseAPIUrl = "http://localhost:8000";
  assert.equal(new OutbreakInfoAPI().baseUrl, "http://localhost:8000");
  assert.equal(new OutbreakInfoAPI("https://example.test").baseUrl, "https://example.test");
});

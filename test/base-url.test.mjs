import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeBaseUrl } from "../src/util.js";
import { LinkdingApi } from "../src/linkding.js";

const examples = [
  ["https://example.com", "https://example.com"],
  ["https://example.com/", "https://example.com"],
  ["https://example.com///", "https://example.com"],
  [" https://example.com:11443/ ", "https://example.com:11443"],
  ["https://example.com/linkding", "https://example.com/linkding"],
  ["https://example.com/linkding/", "https://example.com/linkding"],
  ["http://localhost:9090/", "http://localhost:9090"],
  ["http://[::1]:9090/linkding/", "http://[::1]:9090/linkding"],
];

for (const [input, expected] of examples) {
  test("normalizes " + input, () => {
    assert.equal(normalizeBaseUrl(input), expected);
  });
}

for (const input of [
  "",
  "example.com",
  "ftp://example.com/",
  "https://user:password@example.com/",
  "https://example.com/?q=test",
  "https://example.com/#fragment",
]) {
  test("rejects invalid base URL " + input, () => {
    assert.equal(normalizeBaseUrl(input), null);
  });
}

test("connection test uses a single slash and preserves a context path", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(
      url,
      "https://example.com:11443/linkding/api/bookmarks/?limit=1",
    );
    assert.equal(options.headers.Authorization, "Token test-token");
    return { status: 200, json: async () => ({ results: [] }) };
  });

  const baseUrl = normalizeBaseUrl(" https://example.com:11443/linkding/ ");
  assert.equal(
    await new LinkdingApi({ baseUrl, token: "test-token" }).testConnection(),
    true,
  );
  assert.equal(fetch.mock.callCount(), 1);
});

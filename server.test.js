import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";

import { language, page, server } from "./server.js";

const TEXT = JSON.parse(readFileSync(new URL("./text.json", import.meta.url), "utf8"));
let base;

before(async () => {
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test("the page answers in the visitor's language and direction", async () => {
  const arabic = await fetch(base, { headers: { "accept-language": "ar-EG,ar;q=0.9,en;q=0.5" } });
  assert.equal(arabic.status, 200);
  assert.match(await arabic.text(), /<html lang="ar" dir="rtl">/);
  const german = await fetch(base, { headers: { "accept-language": "de" } });
  assert.match(await german.text(), /<html lang="de" dir="ltr">/);
});

test("an unknown language, or none, gets English", () => {
  assert.equal(language("xx-YY"), "en");
  assert.equal(language(), "en");
  assert.equal(language("xx, fr;q=0.4, de;q=0.8"), "de");
  assert.equal(language("de;q=0, fr"), "fr");
});

test("every language has every text", () => {
  for (const [name, words] of Object.entries(TEXT)) {
    assert.deepEqual(Object.keys(words).sort(), Object.keys(TEXT.en).sort(), name);
    assert.ok(!page(name).includes("undefined"), name);
  }
});

test("health, style and unknown addresses", async () => {
  assert.equal(await (await fetch(`${base}/healthz`)).text(), "ok\n");
  assert.match((await fetch(`${base}/style.css`)).headers.get("content-type"), /text\/css/);
  assert.equal((await fetch(`${base}/nope`)).status, 404);
  assert.equal((await fetch(`${base}/constructor`)).status, 404);
  assert.equal((await fetch(base, { method: "POST" })).status, 405);
});

test("the page carries its security headers", async () => {
  const { headers } = await fetch(base);
  for (const name of [
    "content-security-policy",
    "strict-transport-security",
    "x-content-type-options",
    "x-frame-options",
    "referrer-policy",
  ]) {
    assert.ok(headers.get(name), name);
  }
});

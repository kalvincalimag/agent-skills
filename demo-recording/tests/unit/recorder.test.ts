import assert from "node:assert/strict";
import { test } from "node:test";
import { concatList, concatQuote, easedPath, looksSecret } from "../../src/capture/recorder";

test("ordinary text is typed", () => {
  const ordinary = [
    "Q3 summary",
    "Quarterly revenue for March 2026, all regions",
    "jane.doe@example.com",
    "https://docs.example.com/guides/getting-started/installation",
    "123e4567-e89b-12d3-a456-426614174000",
    "Ask-me-anything",
    "first.last.name",
    "3f9a".repeat(7) + "3f9",
  ];
  for (const text of ordinary) assert.equal(looksSecret(text), false, text);
});

test("each secret shape is refused", () => {
  const secrets: Record<string, string> = {
    "an sk- key": "sk-" + "a".repeat(40),
    "an sk- key inside a sentence": "my key is sk-proj-abc123",
    "a JWT": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.c2lnbmF0dXJlLXZhbHVl",
    "a JWT-shaped token without the usual header": "QWxhZGRpbjpvcGVuIH.NlcmV0IGZvciB0ZXN0.aW5nIG9ubHkgdGhpcw",
    "a 32-character hex run": "3f9a".repeat(8),
    "a 40-character hex hash in a sentence": "commit 4b825dc642cb6eb9a060e54bf8d69288fbee4904 is the base",
    "a base64 run": "QWxhZGRpbjpvcGVuIHNlc2FtZQ9xY2Rl1234",
  };
  for (const [shape, text] of Object.entries(secrets)) assert.equal(looksSecret(text), true, shape);
});

test("the eased path starts and ends exactly at its endpoints and never turns back", () => {
  const from = { x: 0.1, y: 450.7 };
  const to = { x: 1203.37, y: 0.3 };
  const points = easedPath(from, to, 36);
  assert.equal(points.length, 37);
  assert.deepEqual(points[0], from);
  assert.deepEqual(points.at(-1), to);
  for (let index = 1; index < points.length; index += 1) {
    assert.ok(points[index]!.x >= points[index - 1]!.x, `x turns back at step ${index}`);
    assert.ok(points[index]!.y <= points[index - 1]!.y, `y turns back at step ${index}`);
  }
  const step = (index: number) => points[index + 1]!.x - points[index]!.x;
  assert.ok(step(0) < step(17) / 4, "the path does not ease in");
  assert.ok(step(35) < step(17) / 4, "the path does not ease out");
});

test("the concat list quotes paths and holds the last frame until the end", () => {
  assert.equal(concatQuote("C:/My Videos/it's.jpg"), "'C:/My Videos/it'\\''s.jpg'");
  const list = concatList([{ file: "a b.jpg", timestamp: 1000 }, { file: "c.jpg", timestamp: 1250 }], 2000);
  const durations = [...list.matchAll(/^duration (\S+)$/gm)].map((match) => Number(match[1]));
  assert.deepEqual(durations, [0.25, 0.75]);
  assert.match(list, /^file 'a b\.jpg'$/m);
  const files = [...list.matchAll(/^file (.+)$/gm)].map((match) => match[1]);
  assert.deepEqual(files, ["'a b.jpg'", "'c.jpg'", "'c.jpg'"]);
});

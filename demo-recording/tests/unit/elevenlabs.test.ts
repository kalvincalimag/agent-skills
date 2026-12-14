import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { wordsFromAlignment, type Alignment } from "../../src/audio/elevenlabs";

const fixture = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "fixtures", "elevenlabs-response.json");

test("character timings group into words with the first start and last end", () => {
  const { alignment } = JSON.parse(fs.readFileSync(fixture, "utf8")) as { alignment: Alignment };
  const words = wordsFromAlignment(alignment);
  assert.deepEqual(words.map((word) => word.text), ["Create", "a", "report."]);
  assert.equal(words[0]!.start, 0);
  assert.equal(words[0]!.end, 0.35);
  assert.equal(words[2]!.start, 0.5);
  assert.equal(words[2]!.end, 0.98);
});

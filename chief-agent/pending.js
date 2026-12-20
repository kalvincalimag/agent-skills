// Prints what a Claude Code session is waiting on, from the tail of its
// JSON Lines transcript: unanswered question tool calls, recent assistant
// text, and the time of the last activity.
//
// Usage: node pending.js <transcript.jsonl> [since ISO time] [tail MB]
const fs = require('fs');

const [file, since = '', tailMb = '8'] = process.argv.slice(2);
if (!file) {
  console.error('usage: node pending.js <transcript.jsonl> [since ISO time] [tail MB]');
  process.exit(2);
}

const size = fs.statSync(file).size;
const length = Math.min(size, Number(tailMb) * 1e6);
const buffer = Buffer.alloc(length);
const fd = fs.openSync(file, 'r');
fs.readSync(fd, buffer, 0, length, size - length);
fs.closeSync(fd);

const QUESTION_TOOLS = new Set(['AskUserQuestion']);
const asked = new Map();
const answered = new Set();
const texts = [];
let last = '';

for (const line of buffer.toString('utf8').split('\n')) {
  let entry;
  try { entry = JSON.parse(line); } catch { continue; }
  if (!entry.timestamp) continue;
  last = entry.timestamp > last ? entry.timestamp : last;
  const content = entry.message && entry.message.content;
  if (!Array.isArray(content)) continue;
  for (const part of content) {
    if (part.type === 'tool_use' && QUESTION_TOOLS.has(part.name)) {
      asked.set(part.id, { at: entry.timestamp, input: part.input });
    }
    if (part.type === 'tool_result' && part.tool_use_id) answered.add(part.tool_use_id);
    if (entry.type === 'assistant' && part.type === 'text' && part.text.trim() && entry.timestamp >= since) {
      texts.push(`[${entry.timestamp}] ${part.text.replace(/\n/g, ' | ')}`);
    }
  }
}

const open = [...asked].filter(([id]) => !answered.has(id));
console.log(`Last activity: ${last || 'unknown'}`);
console.log(`Unanswered questions: ${open.length}`);
for (const [, { at, input }] of open) {
  for (const q of (input && input.questions) || []) {
    console.log(`\n[${at}] ${q.question}`);
    for (const option of q.options || []) console.log(`  - ${option.label}: ${option.description}`);
  }
}
console.log(`\nAssistant messages${since ? ` since ${since}` : ''}:`);
for (const text of texts.slice(-15)) console.log(text);

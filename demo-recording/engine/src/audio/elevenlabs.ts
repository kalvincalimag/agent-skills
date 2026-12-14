// ElevenLabs text-to-speech with character timings, grouped into words.
// API: POST /v1/text-to-speech/{voice_id}/with-timestamps -> { audio_base64, alignment }.

export type Alignment = { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] };
export type Word = { text: string; start: number; end: number };
export type Speech = { audio: Buffer; words: Word[] };

export const ELEVENLABS_MODEL = "eleven_multilingual_v2";

/** Joins character timings into words, splitting on whitespace. */
export function wordsFromAlignment(alignment: Alignment): Word[] {
  const words: Word[] = [];
  let current: Word | null = null;
  alignment.characters.forEach((character, index) => {
    if (/\s/.test(character)) {
      if (current) words.push(current);
      current = null;
      return;
    }
    const start = alignment.character_start_times_seconds[index] ?? 0;
    const end = alignment.character_end_times_seconds[index] ?? start;
    if (current) {
      current.text += character;
      current.end = end;
    } else current = { text: character, start, end };
  });
  if (current) words.push(current);
  return words;
}

export async function synthesize(text: string, apiKey: string, voiceId: string): Promise<Speech> {
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps`, {
    method: "POST",
    headers: { "xi-api-key": apiKey, "content-type": "application/json" },
    body: JSON.stringify({ text, model_id: ELEVENLABS_MODEL }),
  });
  if (!response.ok) throw new Error(`ElevenLabs answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
  const body = (await response.json()) as { audio_base64: string; alignment: Alignment };
  return { audio: Buffer.from(body.audio_base64, "base64"), words: wordsFromAlignment(body.alignment) };
}

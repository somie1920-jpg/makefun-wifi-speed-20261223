import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One unforgettable word for Wi-Fi speed right now, plus a punchy note.
// "Slothband" fuses sloth + broadband: the speed is not just slow,
// it is professionally, overtime-claiming slow.
const word = "Slothband";
const note = "The loading spinner filed for overtime pay.";
const entry = `${word} — ${note}`;

function validateEntry(word: string, note: string, entry: string): string[] {
  const problems: string[] = [];

  // The word: exactly one unforgettable word, letters only.
  if (!/^[A-Za-z]+$/.test(word)) {
    problems.push("expected the word to be a single letters-only word");
  }
  if (/\s/.test(word)) {
    problems.push("expected the word to contain no whitespace");
  }
  if (word.length < 3 || word.length > 30) {
    problems.push(`expected the word to be 3-30 characters, got ${word.length}`);
  }

  // The note: punchy, at most 8 words and at most 100 characters.
  const noteWords = note.trim().split(/\s+/).filter(Boolean);
  if (noteWords.length < 1 || noteWords.length > 8) {
    problems.push(`expected the note to be 1-8 words, got ${noteWords.length}`);
  }
  if (note.length < 1 || note.length > 100) {
    problems.push(`expected the note to be 1-100 characters, got ${note.length}`);
  }
  if (!/[.!?]$/.test(note)) {
    problems.push("expected the note to end with terminal punctuation");
  }

  // The whole entry: at most 180 characters, one line, clean English text.
  if (entry.length < 1 || entry.length > 180) {
    problems.push(`expected the entry to be 1-180 characters, got ${entry.length}`);
  }
  if (entry !== `${word} — ${note}`) {
    problems.push("expected the entry to be '<word> — <note>'");
  }
  if (/[\r\n\t]/.test(entry)) {
    problems.push("expected exactly one line with no tabs");
  }
  if (entry !== entry.trim() || / {2,}/.test(entry)) {
    problems.push("expected no surrounding whitespace or double spaces");
  }
  if (/https?:\/\/|www\.|#|@|`/.test(entry)) {
    problems.push("expected no URLs, hashtags, mentions, or backticks");
  }
  if (/[^\x20-\x7E\u2014]/.test(entry)) {
    problems.push("expected plain English printable text (em dash separator only)");
  }
  if (/\p{Extended_Pictographic}/u.test(entry)) {
    problems.push("expected no emojis or pictographs");
  }
  if (/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/.test(entry)) {
    problems.push("expected no control or invisible formatting characters");
  }

  // Comedy markers: the joke must land instantly, so the word must carry
  // the sloth/broadband pun and the note must carry the spinner payoff.
  if (!/sloth/i.test(word) || !/band$/i.test(word)) {
    problems.push("expected the word to fuse 'sloth' with 'band'");
  }
  for (const [pattern, label] of [
    [/\bspinner\b/i, "the loading spinner"],
    [/\bovertime\b/i, "the overtime payoff"],
  ] as Array<[RegExp, string]>) {
    if (!pattern.test(note)) {
      problems.push(`expected a comedy marker for ${label}`);
    }
  }

  // Strengthened structural checks: presentation must be exact, not merely
  // close, so a future edit cannot silently degrade the entry's format.
  if (!/^[A-Z][a-z]+$/.test(word)) {
    problems.push("expected the word in Titlecase with no internal capitals");
  }
  if (!/^[A-Z]/.test(note)) {
    problems.push("expected the note to start with a capital letter");
  }
  if ((entry.match(/\u2014/g) ?? []).length !== 1) {
    problems.push("expected exactly one em dash separator");
  }
  if (/[.!?]{2,}/.test(note) || /[.!?]\s/.test(note)) {
    problems.push("expected a single terminal punctuation mark and no internal sentence breaks");
  }
  if (/[,;:()]/.test(note)) {
    problems.push("expected no commas, semicolons, colons, or parentheses in the note");
  }
  const loweredNoteWords = noteWords.map((w) => w.toLowerCase().replace(/[^a-z]/g, ""));
  if (new Set(loweredNoteWords).size !== loweredNoteWords.length) {
    problems.push("expected no repeated words in the note");
  }
  if (loweredNoteWords.includes(word.toLowerCase())) {
    problems.push("expected the note not to repeat the coined word");
  }
  if (/\b(?:wifi|wi-fi|internet|broadband|slow|speed)\b/i.test(note)) {
    problems.push("expected the note to show the joke, not explain Wi-Fi speed literally");
  }

  return problems;
}

const problems = validateEntry(word, note, entry);
if (problems.length > 0) {
  throw new Error(`Invalid entry: ${problems.join("; ")}`);
}

const outputDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), entry, "utf8");

console.log(entry);
console.log(
  `Word: ${word} (${word.length} characters) | Note: ${note.trim().split(/\s+/).length} words, ${note.length} of 100 characters | Entry: ${entry.length} of 180 characters`,
);

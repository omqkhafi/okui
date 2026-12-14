// SPDX-License-Identifier: Apache-2.0

/** A piece of a text, and whether the search matched it. */
export type MatchSegment = { text: string; match: boolean };

// ---------------------------------------------------------------------------------------------
// Searching. UI SDK folds case and Latin accents, and nothing else: Arabic diacritics, the
// hamza forms, the final ta marbuta and alef maqsura all count as different letters, so a person
// who types "احمد" never finds "أحمد". `searchFilter` folds those too, and gives the SDK's
// ranking (an exact label, then its start, a word's start, the text inside it, then the letters
// in order). It is the default filter of a Command and of a TriggerMenu.
// ---------------------------------------------------------------------------------------------

// Marks that carry no letter: Latin accents, Arabic vowel signs and Quranic marks, superscript
// alef, and the tatweel that stretches a word.
const MARKS = /[̀-ͯؐ-ًؚ-ٰٟۖ-ۜ۟-۪ۨ-ۭـ]/g;

// Letters that are one letter for a search: the forms of alef, alef maqsura and yeh, ta marbuta
// and heh, and the Persian and Urdu letters that look like Arabic ones.
const LETTERS: Record<string, string> = {
  ٱ: "ا",
  ى: "ي",
  ی: "ي",
  ے: "ي",
  ة: "ه",
  ہ: "ه",
  ھ: "ه",
  ۀ: "ه",
  ک: "ك",
  گ: "گ",
};

const DIGITS = /[٠-٩۰-۹]/;

function foldChar(char: string): string {
  let folded = char.normalize("NFKD").replace(MARKS, "").toLowerCase();
  if (folded.length === 1) {
    const code = folded.charCodeAt(0);
    if (LETTERS[folded]) {
      folded = LETTERS[folded]!;
    } else if (DIGITS.test(folded)) {
      folded = String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
    }
  }
  return folded;
}

type Folded = {
  /** The text folded for matching. */
  text: string;
  /** For each unit of `text`, where in the original it starts. */
  starts: number[];
  /** The length of the original, so a range can end after the last unit. */
  length: number;
};

const cache = new Map<string, Folded>();

// The text folded one character at a time, with where each folded unit came from: a diacritic
// folds to nothing, and one character can fold to several, so a match in the folded text is
// mapped back to a range of the original, which is what gets marked.
function fold(source: string): Folded {
  const hit = cache.get(source);
  if (hit) return hit;
  let text = "";
  const starts: number[] = [];
  let offset = 0;
  for (const char of source) {
    const folded = foldChar(char);
    for (let index = 0; index < folded.length; index++) {
      starts.push(offset);
    }
    text += folded;
    offset += char.length;
  }
  const result = { text, starts, length: source.length };
  if (cache.size > 5000) cache.clear();
  cache.set(source, result);
  return result;
}

/** A text as a search reads it: folded, so two spellings of one word compare equal. */
export const foldText = (text: string): string => fold(text).text;

type Range = { start: number; end: number };

const WORD_BREAK = /[\s\-_./:,;()[\]{}"'«»،؛؟]/;

// Where in the folded text the folded query is, as the SDK's filters decide it: the whole query
// where it appears, else its letters in order. Returns the folded indexes it covers.
function locate(haystack: string, needle: string): { at: number[]; tier: number } | null {
  if (!needle) return { at: [], tier: 5 };
  const whole = haystack.indexOf(needle);
  if (whole !== -1) {
    const tier =
      haystack === needle
        ? 5
        : whole === 0
          ? 4
          : WORD_BREAK.test(haystack[whole - 1] ?? "")
            ? 3
            : 2;
    return { at: Array.from({ length: needle.length }, (_, i) => whole + i), tier };
  }
  const at: number[] = [];
  let from = 0;
  for (const letter of needle) {
    if (/\s/.test(letter)) continue;
    const found = haystack.indexOf(letter, from);
    if (found === -1) return null;
    at.push(found);
    from = found + 1;
  }
  return at.length ? { at, tier: 1 } : null;
}

const TIER_SCORE = [0, 10, 40, 60, 80, 100];

/**
 * The default filter of a Command. It matches the way UI SDK's `"fuzzy"` does, ignoring case and
 * accents, and also ignores Arabic diacritics and tatweel, treats every form of alef and hamza as
 * one letter, and treats ta marbuta and heh, alef maqsura and yeh, and Arabic, Persian and
 * Western digits as the same. A command's keywords are searched as well, a little below its label.
 * It returns a score, so data commands come out best match first.
 */
export function searchFilter(item: { label: string; keywords?: string[] }, query: string): number {
  const needle = fold(query.trim()).text;
  if (!needle) return 1;
  let best = 0;
  const label = locate(fold(item.label).text, needle);
  if (label)
    best =
      TIER_SCORE[label.tier]! +
      (label.tier === 1 ? 10 * (needle.length / (label.at.at(-1)! - label.at[0]! + 1)) : 0);
  for (const keyword of item.keywords ?? []) {
    const hit = locate(fold(keyword).text, needle);
    if (hit) best = Math.max(best, TIER_SCORE[hit.tier]! * 0.5);
  }
  return best;
}

/**
 * The parts of `text` that `query` matched, as `searchFilter` reads them, in order and joined
 * into the whole text, for marking them. Empty `match`es when nothing matched.
 */
export function matchSearchText(text: string, query: string): MatchSegment[] {
  const folded = fold(text);
  const hit = locate(folded.text, fold(query.trim()).text);
  if (!hit || hit.at.length === 0) return [{ text, match: false }];
  const ranges: Range[] = [];
  for (const index of hit.at) {
    const start = folded.starts[index]!;
    const end = folded.starts[index + 1] ?? folded.length;
    const last = ranges.at(-1);
    if (last && start <= last.end) last.end = Math.max(last.end, end);
    else ranges.push({ start, end });
  }
  const segments: MatchSegment[] = [];
  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor)
      segments.push({ text: text.slice(cursor, range.start), match: false });
    segments.push({ text: text.slice(range.start, range.end), match: true });
    cursor = range.end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), match: false });
  return segments;
}

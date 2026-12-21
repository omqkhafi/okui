// SPDX-License-Identifier: Apache-2.0

import {
  defaultCodec,
  fromText,
  toText,
  type TokenCodec,
  type TokenInputValue,
} from "@ui-sdk/react/token-input";

/**
 * One mention in the text. `start` and `end` are offsets into `MentionValue.text`, which holds the
 * mention as it reads: the trigger and the label, such as `@Maya Chen`. `type` is the `type` of the
 * trigger it came from, and `id` is the `value` of the option that was chosen.
 */
export type Mention = {
  type: string;
  id: string;
  label: string;
  start: number;
  end: number;
};

/** What a field with token triggers holds: the text as it reads, and the mentions in it, in order. */
export type MentionValue = {
  text: string;
  mentions: Mention[];
};

/**
 * Turns the value of the field into text and mentions. `charOf` gives the trigger of a mention's
 * type, so each mention reads as it does in the field. Mention ids are kept: a value read back
 * through `fromMentionValue` has the same mentions.
 */
export function toMentionValue(
  value: TokenInputValue,
  charOf: (type: string) => string = () => "@",
): MentionValue {
  let text = "";
  const mentions: Mention[] = [];
  for (const segment of value) {
    if (typeof segment === "string") {
      text += segment;
      continue;
    }
    const start = text.length;
    text += charOf(segment.type) + segment.label;
    mentions.push({
      type: segment.type,
      id: segment.value,
      label: segment.label,
      start,
      end: text.length,
    });
  }
  return { text, mentions };
}

/**
 * Turns a value into the segments the field edits. A mention whose range is outside the text, or
 * inside another one, stays as the plain text it covers.
 */
export function fromMentionValue(value: MentionValue | undefined): TokenInputValue {
  if (!value) return [];
  const { text, mentions } = value;
  const ordered = [...mentions].sort((a, b) => a.start - b.start);
  const segments: TokenInputValue = [];
  let cursor = 0;
  for (const mention of ordered) {
    if (mention.start < cursor || mention.end > text.length || mention.end <= mention.start) {
      continue;
    }
    if (mention.start > cursor) segments.push(text.slice(cursor, mention.start));
    segments.push({ type: mention.type, value: mention.id, label: mention.label });
    cursor = mention.end;
  }
  if (cursor < text.length) segments.push(text.slice(cursor));
  return segments;
}

/**
 * The value as text to store or send. Each mention is written as `[@label](type:id)` unless you
 * give a `format`, so the names can change and the ids still say who was meant. `codec` is the
 * form the field itself uses for `name`, the clipboard and `fromText`.
 */
export function serializeMentions(
  value: MentionValue,
  options: { format?: (mention: Mention) => string; codec?: TokenCodec } = {},
): string {
  const { format, codec = defaultCodec } = options;
  if (!format) return toText(fromMentionValue(value), codec);
  let out = "";
  let cursor = 0;
  for (const mention of [...value.mentions].sort((a, b) => a.start - b.start)) {
    if (mention.start < cursor || mention.end > value.text.length) continue;
    out += value.text.slice(cursor, mention.start) + format(mention);
    cursor = mention.end;
  }
  return out + value.text.slice(cursor);
}

/** Text from `serializeMentions` back into a value, given the trigger of each type. */
export function parseMentions(
  text: string,
  charOf: (type: string) => string = () => "@",
  codec: TokenCodec = defaultCodec,
): MentionValue {
  return toMentionValue(fromText(text, codec), charOf);
}

/** Whether two mention values hold the same text and the same mentions. */
export function sameMentions(a: MentionValue, b: MentionValue): boolean {
  return (
    a === b ||
    (a.text === b.text &&
      a.mentions.length === b.mentions.length &&
      a.mentions.every((mention, index) => {
        const other = b.mentions[index]!;
        return (
          mention.type === other.type &&
          mention.id === other.id &&
          mention.label === other.label &&
          mention.start === other.start &&
          mention.end === other.end
        );
      }))
  );
}

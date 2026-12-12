// SPDX-License-Identifier: Apache-2.0

/**
 * The sizes of the groups a code is written in, `[3, 3]` for `123 456`. Sizes that do not add up
 * to the length of the code, or that are not whole and positive, are no groups: the code is one.
 */
export function groupSizes(length: number, groups?: number[]): number[] {
  if (!groups || groups.length === 0) return [length];
  const whole = groups.every((size) => Number.isInteger(size) && size > 0);
  const sum = groups.reduce((total, size) => total + size, 0);
  return whole && sum === length ? groups : [length];
}

/** The seconds left as minutes and seconds: `0:30`, `1:05`. Never below zero. */
export function formatCountdown(seconds: number): string {
  const left = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
}

/**
 * What a slot shows of its character. A masked code shows a dot in place of each character, and
 * the one just typed (`revealed`) stays as it is for a moment so a typo can be seen.
 */
export function shownCharacter(
  character: string | undefined,
  { mask, revealed }: { mask: boolean; revealed: boolean },
): string {
  if (!character) return "";
  return mask && !revealed ? "•" : character;
}

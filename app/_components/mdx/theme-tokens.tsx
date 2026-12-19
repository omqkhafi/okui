// SPDX-License-Identifier: Apache-2.0
import { contrastRatio, parseOklchString } from "../../_lib/color";
import type { SiteMessages } from "../../_lib/messages";
import { DEFAULT_CHOICE, generateTheme, type Tokens } from "../../_lib/theme-gen";
import { TOKEN_GROUPS } from "../../_lib/theme-token-groups";

type Messages = SiteMessages["themes"]["tokens"];
export type { TokenGroup } from "../../_lib/theme-token-groups";
import type { TokenGroup } from "../../_lib/theme-token-groups";

// [text or mark, what it sits on]: the pair whose contrast the row shows.
const PAIRS: Record<string, [string, string]> = {
  foreground: ["foreground", "background"],
  "muted-foreground": ["muted-foreground", "background"],
  "primary-foreground": ["primary-foreground", "primary"],
  "border-strong": ["border-strong", "background"],
  ring: ["ring", "background"],
  success: ["success-foreground", "success"],
  warning: ["warning-foreground", "warning"],
  info: ["info-foreground", "info"],
  danger: ["danger-foreground", "danger"],
};

function ratio(tokens: Tokens, [fg, bg]: [string, string]): string {
  const value = contrastRatio(parseOklchString(tokens[fg]!)!, parseOklchString(tokens[bg]!)!);
  return `${value.toFixed(1)}:1`;
}

// The tokens of the neutral theme in light and dark, with what each is for and, where a pair has
// to be read or seen, its contrast. The other bases and accents keep the same contrast: the
// generator holds them to the same numbers.
export function ThemeTokens({ group, m }: { group: TokenGroup; m: Messages }) {
  const theme = generateTheme(DEFAULT_CHOICE);
  const uses = m.uses as Record<string, string>;
  return (
    <div className="not-prose my-6 overflow-hidden rounded-(--ok-radius-surface) bg-card shadow-md">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-muted/70 text-start text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-2 text-start font-medium">
              {m.token}
            </th>
            <th scope="col" className="px-4 py-2 text-start font-medium">
              {m.light}
            </th>
            <th scope="col" className="px-4 py-2 text-start font-medium">
              {m.dark}
            </th>
            <th scope="col" className="hidden px-4 py-2 text-start font-medium sm:table-cell">
              {m.use}
            </th>
            <th scope="col" className="hidden px-4 py-2 text-start font-medium md:table-cell">
              {m.onBackground}
            </th>
          </tr>
        </thead>
        <tbody>
          {TOKEN_GROUPS[group].map((name) => {
            const pair = PAIRS[name];
            return (
              <tr key={name} className="even:bg-muted/35">
                <th scope="row" className="px-4 py-3 text-start font-normal">
                  <code dir="ltr" className="text-xs">
                    {name}
                  </code>
                </th>
                {([theme.light, theme.dark] as const).map((tokens, index) => (
                  <td key={index} className="px-4 py-3">
                    <span
                      className="block size-8 rounded-md ring-1 ring-foreground/15 ring-inset"
                      style={{ backgroundColor: tokens[name] }}
                      role="img"
                      aria-label={tokens[name]}
                    />
                  </td>
                ))}
                <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                  {uses[name] ?? ""}
                </td>
                <td
                  dir="ltr"
                  className="hidden px-4 py-3 text-start text-xs text-muted-foreground tabular-nums md:table-cell"
                >
                  {pair ? `${ratio(theme.light, pair)} · ${ratio(theme.dark, pair)}` : ""}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// SPDX-License-Identifier: Apache-2.0
"use client";

import { FieldLookProvider } from "@/hooks/okui/use-field-look";

import { GROUPS, LOOKS, ROWS, type Row } from "./rows";

/** `button-outline-xs`: the name of a row, and the front of the test id of each sample in it. */
export const rowName = (row: Row) =>
  [row.component, row.variant ?? "base", row.size ?? "na"].join("-");

// The measuring script reads these attributes, so what a row expects is written once, in `rows.tsx`.
const attributes = (row: Row) => ({
  "data-group": row.group,
  "data-component": row.component,
  "data-variant": row.variant,
  "data-size": row.size,
  "data-role": row.role,
  "data-height": row.height,
  "data-radius": row.radius,
  "data-soft-fill": row.softFill,
  "data-box": row.box,
  "data-opens": row.opens,
  "data-hover": row.hover ? "" : undefined,
  "data-popup": row.popup,
  "data-file": row.file,
});

// Every component below a look is drawn in each of the three, side by side. This is a lab page for
// the team: it measures how the looks agree and asserts nothing about it.
export function Fixtures() {
  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-10 p-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Looks</h1>
        <p className="text-sm text-muted-foreground">
          One row per component, size and variant; one column per look. Change the color mode and
          the direction in Preview settings. A popup is measured open: press its trigger.
        </p>
      </header>
      {GROUPS.map((group) => (
        <section key={group.id} aria-labelledby={`looks-${group.id}`} className="flex flex-col">
          <h2 id={`looks-${group.id}`} className="text-lg font-medium">
            {group.title}
            <span className="ms-2 text-sm font-normal text-muted-foreground">{group.note}</span>
          </h2>
          <div className="grid grid-cols-[12rem_repeat(3,minmax(0,1fr))] gap-x-4 border-b border-border py-2 text-xs text-muted-foreground">
            <span>Component</span>
            {LOOKS.map((look) => (
              <span key={look}>{look}</span>
            ))}
          </div>
          {ROWS.filter((row) => row.group === group.id).map((row) => {
            const name = rowName(row);
            return (
              <div
                key={name}
                role="row"
                data-testid={`looks-row-${name}`}
                data-row={name}
                {...attributes(row)}
                className="grid grid-cols-[12rem_repeat(3,minmax(0,1fr))] items-center gap-x-4 border-b border-border/50 py-3"
              >
                <span role="rowheader" className="text-xs text-muted-foreground">
                  {[row.component, row.variant, row.size].filter(Boolean).join(" · ")}
                </span>
                {LOOKS.map((look) => (
                  <div
                    key={look}
                    role="cell"
                    data-look={look}
                    className="flex min-w-0 items-center"
                  >
                    <FieldLookProvider variant={look}>
                      <div data-testid={`looks-${name}-${look}`} className="contents">
                        {row.render()}
                      </div>
                    </FieldLookProvider>
                  </div>
                ))}
              </div>
            );
          })}
        </section>
      ))}
    </main>
  );
}

// SPDX-License-Identifier: Apache-2.0
"use client";

import { useRef, useState } from "react";

import { Icon } from "@/components/okui/icon";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CopyIcon } from "@/lib/okui/icons/copy";

import { CONTROL, CONTROL_ICON } from "./control";

type Source =
  /** The text itself. */
  | { text: string }
  /** The text of the `<pre>` inside the closest ancestor that matches the selector. */
  | { closest: string }
  /** Registry item files to fetch and join, for "Copy all". */
  | { urls: string[] };

type Props = Source & {
  label: string;
  done: string;
  failed: string;
  /** "icon" shows only the icon; "text" shows the label beside it. */
  variant?: "icon" | "text";
  className?: string;
};

async function resolveText(source: Source, button: HTMLElement): Promise<string> {
  if ("text" in source) return source.text;
  if ("closest" in source) {
    return button.closest(source.closest)?.querySelector("pre")?.textContent ?? "";
  }
  const parts = await Promise.all(
    source.urls.map(async (url) => {
      const item = (await (await fetch(url)).json()) as {
        files?: { target?: string; path: string; content?: string }[];
      };
      return (item.files ?? []).map((file) => {
        const target = file.target ?? file.path;
        const mark = target.endsWith(".css") ? `/* ${target} */` : `// ${target}`;
        return `${mark}\n${file.content ?? ""}`;
      });
    }),
  );
  return parts.flat().join("\n\n");
}

// The only place that writes to the clipboard. The outcome is spoken by a status region, since the
// icon alone says nothing to a screen reader.
export function CopyButton({ label, done, failed, variant = "icon", className, ...source }: Props) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  async function copy(event: React.MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(await resolveText(source as Source, button));
      setState("done");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  return (
    <>
      <button
        type="button"
        className={`${variant === "icon" ? CONTROL_ICON : CONTROL} ${className ?? ""}`}
        aria-label={variant === "icon" ? label : undefined}
        onClick={copy}
      >
        <Icon icon={state === "done" ? CheckIcon : CopyIcon} />
        {variant === "text" && <span>{label}</span>}
      </button>
      <span role="status" className="sr-only">
        {state === "done" ? done : state === "failed" ? failed : ""}
      </span>
    </>
  );
}

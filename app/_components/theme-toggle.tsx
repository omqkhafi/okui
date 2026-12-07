// SPDX-License-Identifier: Apache-2.0
"use client";

import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";

import { setPageTheme, usePageTheme } from "../_lib/use-theme";
import { CONTROL } from "./control";

export function ThemeToggle({ label }: { label: string }) {
  const theme = usePageTheme();
  return (
    <button
      type="button"
      className={`${CONTROL} size-9 px-0`}
      aria-label={label}
      aria-pressed={theme === "dark"}
      onClick={() => setPageTheme(theme === "dark" ? "light" : "dark")}
    >
      <Icon icon={Sun03Icon} className="dark:hidden" />
      <Icon icon={Moon02Icon} className="hidden dark:block" />
    </button>
  );
}

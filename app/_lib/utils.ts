// SPDX-License-Identifier: Apache-2.0
// The site's own `cn`, the helper a shadcn project keeps at `@/lib/utils`. Components do not ship it:
// they import it from the project they are installed into, and only `init` installs a copy for a
// project that has none (registry/okui/lib/utils.ts).
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

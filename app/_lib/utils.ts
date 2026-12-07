// SPDX-License-Identifier: Apache-2.0
// The site's own `cn`, the helper a shadcn project keeps at `@/lib/utils`. OKUI does not ship it:
// components import it from the project they are installed into.
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

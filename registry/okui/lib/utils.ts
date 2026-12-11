// SPDX-License-Identifier: Apache-2.0
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names and resolves Tailwind conflicts: the `cn` helper of a shadcn project. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

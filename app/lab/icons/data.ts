// SPDX-License-Identifier: Apache-2.0
// The shape of what `data/route.ts` serves: the whole set, read from icons/source.
import type { IconData } from "@/lib/okui/icon-render";

export type LabIcon = Omit<IconData, "name"> & {
  tags: { en: string[]; ar: string[] };
  status?: "review";
  note?: string;
};

export type LabSet = {
  categories: {
    id: string;
    name: { en: string; ar: string };
    subcategories: { id: string; name: { en: string; ar: string }; icons: string[] }[];
  }[];
  icons: Record<string, LabIcon>;
};

// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Input } from "@/components/okui/input";
import { Toggle } from "@/components/okui/toggle";

export const metadata: Metadata = { title: "Text fixtures" };

// The same words in Latin and in Arabic, in the controls that show text in a box of fixed height.
const rows = [
  ["en", "Save changes", "ltr"],
  ["ar", "حفظ التغييرات", "rtl"],
  ["ar", "تم الحفظ بنجاح", "rtl"],
  ["ar", "جارٍ التحميل", "rtl"],
] as const;

export default function Page() {
  return (
    <main className="p-6 space-y-4">
      {rows.map(([lang, text, dir], i) => (
        <div key={i} dir={dir} lang={lang} className="flex flex-wrap items-center gap-4">
          {(["sm", "default", "lg"] as const).map((s) => (
            <Button key={s} size={s} data-testid={`button-${s}-${i}`}>
              {text}
            </Button>
          ))}
          <Button variant="outline" data-testid={`button-outline-${i}`}>
            {text}
          </Button>
          <Input fullWidth defaultValue={text} data-testid={`input-${i}`} className="w-48" />
          <Toggle variant="outline" data-testid={`toggle-${i}`}>
            {text}
          </Toggle>
          <Badge data-testid={`badge-${i}`}>{text}</Badge>
          <Badge size="lg" variant="secondary" data-testid={`badge-lg-${i}`}>
            {text}
          </Badge>
        </div>
      ))}
    </main>
  );
}

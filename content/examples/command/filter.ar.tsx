"use client";

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  commandFilter,
} from "@/components/okui/command";
import { Select, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome
import * as React from "react";

const commands = [
  { label: "الرئيسية" },
  { label: "صندوق الوارد", keywords: ["بريد", "رسائل"] },
  { label: "المستندات" },
  { label: "ملف جديد" },
  { label: "مجلد جديد" },
  { label: "تكبير" },
  { label: "تصغير" },
  { label: "حذف", keywords: ["إزالة", "سلة المحذوفات"] },
  { label: "الإعدادات", keywords: ["تفضيلات"] },
];

const modes = [
  { value: "default", label: "الافتراضي" },
  { value: "fuzzy", label: "تقريبي" },
  { value: "contains", label: "يحتوي" },
  { value: "startsWith", label: "يبدأ بـ" },
  { value: "words", label: "كلمات" },
];
type Mode = "default" | "fuzzy" | "contains" | "startsWith" | "words";

// A filter that returns a score ranks as well as hides: 0 hides, higher goes first. This one keeps
// a command when every word typed starts a word of its label.
function words(item: { label: string }, query: string) {
  return query
    .trim()
    .split(/\s+/)
    .every((word) =>
      item.label.split(" ").some((part) => commandFilter({ label: part }, word) >= 80),
    );
}

// `filter` takes the default `commandFilter`, `"fuzzy"`, `"contains"`, `"startsWith"` (the SDK's
// own, which fold case and Latin accents only) or a function. `keywords` add words that match
// without being shown.
export default function CommandFilterExample() {
  const outcome = useOutcome(); // @outcome
  const [mode, setMode] = React.useState<Mode>("default");
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Select items={modes} value={mode} onValueChange={(next) => next && setMode(next as Mode)}>
        <SelectTrigger aria-label="الترشيح" />
      </Select>
      <Command
        filter={mode === "default" ? commandFilter : mode === "words" ? words : mode}
        onAction={outcome} // @outcome
      >
        <CommandInput placeholder="جرّب «مج» أو «حذف» أو «سلة»" />
        <CommandEmpty />
        <CommandList>
          {commands.map((command) => (
            <CommandItem key={command.label} value={command.label} keywords={command.keywords}>
              {command.label}
            </CommandItem>
          ))}
        </CommandList>
      </Command>
    </div>
  );
}

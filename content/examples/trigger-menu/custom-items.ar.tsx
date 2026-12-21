"use client";

import { Label } from "@/components/okui/label";
import { Textarea, type TriggerMenuData } from "@/components/okui/textarea";
import { UsersIcon } from "@/lib/okui/icons/users";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "ahmad", label: "أحمد الغامدي" },
  { value: "eman", label: "إيمان العتيبي" },
  { value: "khalid", label: "خالد المطيري" },
  { value: "noura", label: "نورة السبيعي" },
  { value: "abdullah", label: "عبدالله الحربي", disabled: true },
];

// `spaces`, `pattern` and `maxLength` decide what a query may hold, `filter` how it narrows the
// items, and `insertText` what replaces the trigger and the query. Hints, groups and a disabled
// row are data: the list draws them for you.
const items: TriggerMenuData = [
  {
    type: "group",
    label: "الأشخاص",
    items: people.map((person) => ({
      ...person,
      hint: person.disabled ? "معطّل" : `@${person.value}`,
    })),
  },
  { type: "separator" },
  {
    value: "here",
    label: "هنا",
    keywords: ["الجميع", "القناة"],
    icon: UsersIcon,
  },
];

const mention = {
  char: "@",
  spaces: 2,
  maxLength: 30,
  pattern: /[\p{L}\p{M}.'-]/u,
  filter: "startsWith" as const,
  insertText: (item: { label: string }) => `@${item.label.split(" ")[0]} `,
  items,
};

export default function TriggerMenuCustomItemsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-custom">الرسالة</Label>
      <Textarea
        id="trigger-menu-custom"
        fullWidth
        placeholder="اكتب @ واسمًا أول"
        triggers={[mention]}
        onSelect={outcome} // @outcome
      />
    </div>
  );
}

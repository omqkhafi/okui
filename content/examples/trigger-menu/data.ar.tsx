"use client";

import { Label } from "@/components/okui/label";
import {
  TriggerMenu,
  TriggerMenuInput,
  type TriggerMenuData,
} from "@/components/okui/trigger-menu";
import { MegaphoneIcon } from "@/lib/okui/icons/megaphone";
import { UsersIcon } from "@/lib/okui/icons/users";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The items as data: items, plain strings, groups and separators. OKUI reads `icon`, `mirror` and
// `hint` from each item as well, and draws the rows, the groups and the separators for you.
const items: TriggerMenuData = [
  {
    type: "group",
    label: "الأشخاص",
    items: [
      { value: "ahmad", label: "أحمد الغامدي", hint: "@ahmad" },
      { value: "eman", label: "إيمان العتيبي", hint: "@eman" },
      { value: "khalid", label: "خالد المطيري", hint: "@khalid" },
      { value: "noura", label: "نورة السبيعي", hint: "@noura" },
    ],
  },
  { type: "separator" },
  { value: "team", label: "فريق التصميم", icon: UsersIcon, keywords: ["مجموعة", "مصممون"] },
  { value: "all", label: "الجميع", icon: MegaphoneIcon, hint: "ينبّه ٢٤ شخصًا" },
];

export default function TriggerMenuDataExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-data">الرسالة</Label>
      <TriggerMenu
        triggers={[{ char: "@", items }]}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput id="trigger-menu-data" fullWidth placeholder="اكتب @ للإشارة" />
      </TriggerMenu>
    </div>
  );
}

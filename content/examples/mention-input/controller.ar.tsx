"use client";

import { Button } from "@/components/okui/button";
import * as React from "react";

import {
  Textarea,
  createMentionController,
  createMentionMenuController,
  type FieldTriggerOption,
} from "@/components/okui/textarea";

const people: FieldTriggerOption[] = [
  { value: "ahmad", label: "أحمد الغامدي", description: "مهندس" },
  { value: "eman", label: "إيمان العتيبي", description: "قائدة التصميم" },
  { value: "khalid", label: "خالد المطيري", description: "المنتج" },
  { value: "noura", label: "نورة السبيعي", description: "الدعم" },
  { value: "abdullah", label: "عبدالله الحربي", description: "البحث" },
];

// A controller inserts a mention at the caret, reads the field and clears it; a menu controller
// opens a list from anywhere. The buttons keep the field's focus: a press on them must not take it.
export default function MentionInputControllerExample() {
  const [input] = React.useState(createMentionController);
  const [menu] = React.useState(createMentionMenuController);
  const keep = (event: React.MouseEvent) => event.preventDefault();
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onMouseDown={keep}
          onClick={() => menu.open({ trigger: "@" })}
        >
          إشارة
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onMouseDown={keep}
          onClick={() =>
            input.insert({ type: "person", value: people[0]!.value, label: people[0]!.label })
          }
        >
          إضافة أول شخص
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onMouseDown={keep}
          onClick={() => input.clear()}
        >
          مسح
        </Button>
      </div>
      <Textarea
        aria-label="تعليق"
        controller={input}
        fullWidth
        menuController={menu}
        placeholder="اكتب تعليقًا، @ للإشارة"
        triggers={[
          {
            char: "@",
            insert: "token",
            type: "person",
            avatars: true,
            items: people,
          },
        ]}
      />
    </div>
  );
}

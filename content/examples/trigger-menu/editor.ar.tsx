"use client";

import * as React from "react";

import { Label } from "@/components/okui/label";
import { Textarea } from "@/components/okui/textarea";
import {
  TriggerMenu,
  textFieldAdapter,
  type TextEditorAdapter,
} from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "ahmad", label: "أحمد الغامدي" },
  { value: "eman", label: "إيمان العتيبي" },
  { value: "khalid", label: "خالد المطيري" },
  { value: "noura", label: "نورة السبيعي" },
  { value: "abdullah", label: "عبدالله الحربي" },
];

// `editor` connects the list to a field you render yourself, or to another editor: an adapter
// reads its text and selection, measures a rectangle at an offset and replaces a range as one undo
// step. `textFieldAdapter()` makes one for any textarea or input, here the plain Textarea.
export default function TriggerMenuEditorExample() {
  const outcome = useOutcome(); // @outcome
  const [editor, setEditor] = React.useState<TextEditorAdapter>();
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-editor">الملاحظات</Label>
      <TriggerMenu
        editor={editor}
        triggers={[{ char: "@", items: people }]}
        onSelect={outcome} // @outcome
      >
        <Textarea
          id="trigger-menu-editor"
          fullWidth
          placeholder="اكتب @ للإشارة إلى أحد"
          ref={(field) => {
            if (field && editor?.element !== field) setEditor(textFieldAdapter(field));
          }}
        />
      </TriggerMenu>
    </div>
  );
}

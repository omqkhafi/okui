"use client";

import { MorphSelect } from "@/components/okui/morph-select";

const items = [
  { value: "a", label: "ألفا" },
  { value: "b", label: "بيتا" },
  { value: "c", label: "جاما" },
];

export default function MorphSelectStatesExample() {
  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
      <MorphSelect label="معطّل" items={items} defaultValue="a" disabled />
      <MorphSelect label="للقراءة فقط" items={items} defaultValue="b" readOnly />
      <MorphSelect label="جارٍ التحميل" items={items} defaultValue="c" loading />
      <MorphSelect label="غير صالح" items={items} invalid placeholder="مطلوب" />
    </div>
  );
}

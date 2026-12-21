"use client";

import { Select } from "@/components/okui/select";

const items = [
  { value: "a", label: "ألفا" },
  { value: "b", label: "بيتا" },
  { value: "c", label: "جاما" },
];

export default function MorphSelectStatesExample() {
  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
      <Select morph label="معطّل" items={items} defaultValue="a" disabled />
      <Select morph label="للقراءة فقط" items={items} defaultValue="b" readOnly />
      <Select morph label="جارٍ التحميل" items={items} defaultValue="c" loading />
      <Select morph label="غير صالح" items={items} invalid placeholder="مطلوب" />
    </div>
  );
}

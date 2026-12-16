"use client";

import { DatePicker } from "@/components/okui/date-picker";

function Option({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

// A bare field is the text alone, and while it has the focus it shows the caret and nothing else. Use
// that only where the place shows the text is editable; elsewhere give it `focusLine` (a line under
// the text) or `focusRing` (a rounded box and its halo), or use `soft`.
export default function DatePickerBareFocusExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Option label="المؤشر فقط">
        <DatePicker variant="bare" aria-label="التاريخ" />
      </Option>
      <Option label="مع خط">
        <DatePicker variant="bare" focusLine aria-label="التاريخ" />
      </Option>
      <Option label="مع حلقة">
        <DatePicker variant="bare" focusRing aria-label="التاريخ" />
      </Option>
    </div>
  );
}

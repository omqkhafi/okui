"use client";

import { InlineEdit } from "@/components/okui/inline-edit";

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
export default function InlineEditBareFocusExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Option label="Caret only">
        <InlineEdit variant="bare" label="Project name" defaultValue="Atlas web app" />
      </Option>
      <Option label="With line">
        <InlineEdit variant="bare" focusLine label="Project name" defaultValue="Atlas web app" />
      </Option>
      <Option label="With ring">
        <InlineEdit variant="bare" focusRing label="Project name" defaultValue="Atlas web app" />
      </Option>
    </div>
  );
}

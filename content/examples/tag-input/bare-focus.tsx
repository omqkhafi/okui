"use client";

import { TagInput } from "@/components/okui/tag-input";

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
export default function TagInputBareFocusExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Option label="Caret only">
        <TagInput variant="bare" fullWidth aria-label="Tags" defaultValue={["design"]} />
      </Option>
      <Option label="With line">
        <TagInput variant="bare" focusLine fullWidth aria-label="Tags" defaultValue={["design"]} />
      </Option>
      <Option label="With ring">
        <TagInput variant="bare" focusRing fullWidth aria-label="Tags" defaultValue={["design"]} />
      </Option>
    </div>
  );
}

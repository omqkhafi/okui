"use client";

import { useState } from "react";

import { EmailInput } from "@/components/okui/email-input";
import { ExpandingInput, Input, type ExpandFrom } from "@/components/okui/input";
import { PasswordField } from "@/components/okui/password-field";
import { SearchInput } from "@/components/okui/search-input";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { Textarea } from "@/components/okui/textarea";
import { UrlInput } from "@/components/okui/url-input";

const FROM: { value: ExpandFrom; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "end", label: "End" },
];

// The same wrapper folds every field. Its options sit on ExpandingInput: `expandFrom` is where
// the closed button sits, and `auto` (the default) grows toward the side that has room.
// `overlay` says whether the open field grows over its neighbors. Each field has its own row,
// so an open field does not cover the others.
export default function ExpandingFieldsExample() {
  const [expandFrom, setExpandFrom] = useState<ExpandFrom>("auto");
  const [overlay, setOverlay] = useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Segmented
          aria-label="Grow from"
          size="sm"
          value={expandFrom}
          onValueChange={(value) => value && setExpandFrom(value as ExpandFrom)}
        >
          {FROM.map((item) => (
            <SegmentedItem key={item.value} value={item.value}>
              {item.label}
            </SegmentedItem>
          ))}
        </Segmented>
        <Segmented
          aria-label="Overlay"
          size="sm"
          value={overlay ? "overlay" : "flow"}
          onValueChange={(value) => value && setOverlay(value === "overlay")}
        >
          <SegmentedItem value="overlay">Overlay</SegmentedItem>
          <SegmentedItem value="flow">In flow</SegmentedItem>
        </Segmented>
      </div>
      <div className="flex w-full flex-col items-center gap-3">
        <ExpandingInput expandFrom={expandFrom} overlay={overlay}>
          <Input aria-label="Name" placeholder="Name" />
        </ExpandingInput>
        <ExpandingInput expandFrom={expandFrom} overlay={overlay}>
          <EmailInput aria-label="Email" />
        </ExpandingInput>
        <ExpandingInput expandFrom={expandFrom} overlay={overlay}>
          <SearchInput aria-label="Search" />
        </ExpandingInput>
        <ExpandingInput expandFrom={expandFrom} overlay={overlay}>
          <UrlInput aria-label="Website" />
        </ExpandingInput>
        <ExpandingInput expandFrom={expandFrom} overlay={overlay}>
          <PasswordField aria-label="Password" />
        </ExpandingInput>
        <ExpandingInput expandFrom={expandFrom} overlay={overlay}>
          <Textarea aria-label="Note" placeholder="Note" />
        </ExpandingInput>
      </div>
      <code dir="ltr" className="text-xs text-muted-foreground">
        {`expandFrom="${expandFrom}" overlay={${overlay}}`}
      </code>
    </div>
  );
}

"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";

const ITEMS = [
  { id: "1", title: "Invoices" },
  { id: "2", title: "Inventory" },
  { id: "3", title: "Integrations" },
];

// `shortcut` is a key in the syntax of the UI SDK. It opens the field from anywhere on the page and
// puts the focus in it. The closed button names it for assistive technology, and a wide closed
// button (`collapsedWidth`) draws the key cap for the platform of the reader.
export default function SearchInputShortcutExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <ExpandingInput shortcut="mod+k">
        <SearchInput aria-label="Search the app" items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput collapsedWidth={220} expandedWidth={320} shortcut="/">
        <SearchInput aria-label="Search the app" items={ITEMS} />
      </ExpandingInput>
    </div>
  );
}

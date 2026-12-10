"use client";

import { ExpandingSearch } from "@/components/okui/expanding-search";

const ITEMS = [
  { id: "1", title: "Invoices" },
  { id: "2", title: "Inventory" },
  { id: "3", title: "Integrations" },
];

// `shortcut` is a key in the syntax of the UI SDK. It opens the field from anywhere on the page and
// puts the focus in it. The closed button names it for assistive technology, and a wide closed
// button (`collapsedWidth`) draws the key cap for the platform of the reader.
export default function ExpandingSearchShortcutExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <ExpandingSearch label="Search the app" shortcut="mod+k" items={ITEMS} />
      <ExpandingSearch
        label="Search the app"
        shortcut="/"
        collapsedWidth={220}
        expandedWidth={320}
        items={ITEMS}
      />
    </div>
  );
}

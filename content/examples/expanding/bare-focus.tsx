"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput, type SearchInputItem } from "@/components/okui/search-input";

const ITEMS: SearchInputItem[] = [
  { id: "p1", title: "Mobile onboarding", group: "Projects" },
  { id: "p2", title: "Arc website", group: "Projects" },
];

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
export default function SearchInputBareFocusExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Option label="Caret only">
        <ExpandingInput defaultExpanded>
          <SearchInput variant="bare" aria-label="Search projects" items={ITEMS} />
        </ExpandingInput>
      </Option>
      <Option label="With line">
        <ExpandingInput defaultExpanded>
          <SearchInput variant="bare" focusLine aria-label="Search projects" items={ITEMS} />
        </ExpandingInput>
      </Option>
      <Option label="With ring">
        <ExpandingInput defaultExpanded>
          <SearchInput variant="bare" focusRing aria-label="Search projects" items={ITEMS} />
        </ExpandingInput>
      </Option>
    </div>
  );
}

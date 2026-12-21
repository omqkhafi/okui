"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";

const ITEMS = [
  { id: "1", title: "ألفا" },
  { id: "2", title: "بيتا" },
];

// المقاسات هي رموز التحكم، فيقف الزر والحقل المفتوح بمحاذاة Button أو Input من المقاس نفسه.
export default function SearchInputSizesExample() {
  return (
    <div className="flex flex-col items-center gap-3">
      {(["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <ExpandingInput key={size}>
          <SearchInput size={size} aria-label={`بحث ${size}`} items={ITEMS} />
        </ExpandingInput>
      ))}
    </div>
  );
}

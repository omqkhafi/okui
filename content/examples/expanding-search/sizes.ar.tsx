"use client";

import { ExpandingSearch } from "@/components/okui/expanding-search";

const ITEMS = [
  { id: "1", title: "ألفا" },
  { id: "2", title: "بيتا" },
];

// المقاسات هي رموز التحكم، فيقف الزر والحقل المفتوح بمحاذاة Button أو Input من المقاس نفسه.
export default function ExpandingSearchSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {(["xs", "sm", "default", "lg", "xl", "2xl"] as const).map((size) => (
        <ExpandingSearch key={size} size={size} label={`بحث ${size}`} items={ITEMS} />
      ))}
    </div>
  );
}

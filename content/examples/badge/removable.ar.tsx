"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";

const ALL = ["التصميم", "الفواتير", "الجوال", "إمكانية الوصول"];

// `onRemove` adds the button. The badge removes nothing itself: take it out of your state. The
// button is named "Remove" followed by the text of the badge, and `removeLabel` replaces that.
export default function BadgeRemovableExample() {
  const [tags, setTags] = useState(ALL);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {tags.map((tag) => (
        <Badge
          key={tag}
          variant="secondary"
          size="lg"
          onRemove={() => setTags((all) => all.filter((item) => item !== tag))}
        >
          {tag}
        </Badge>
      ))}
      {tags.length < ALL.length ? (
        <button
          type="button"
          className="rounded-sm px-1 text-xs text-muted-foreground underline underline-offset-4 ok-focus-ring"
          onClick={() => setTags(ALL)}
        >
          إعادة
        </button>
      ) : null}
    </div>
  );
}

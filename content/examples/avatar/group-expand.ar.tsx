"use client";

import { useState } from "react";

import { Avatar, AvatarGroup, AvatarGroupCount } from "@/components/okui/avatar";

const people = [
  "نورة العتيبي",
  "الجوهرة الشمري",
  "عبد الله القحطاني",
  "محمد بن سلمان",
  "ريم الدوسري",
];

// The group does not expand by itself: the page decides what to render. With `onClick` the count
// is a button named "Show 2 more", and "Show fewer" once `expanded` is set.
export default function AvatarGroupExpandExample() {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? people : people.slice(0, 3);
  return (
    <AvatarGroup aria-label="فريق التصميم">
      {shown.map((name) => (
        <Avatar key={name} name={name} />
      ))}
      <AvatarGroupCount
        count={people.length - 3}
        expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
      >
        {expanded ? "\u2212" : undefined}
      </AvatarGroupCount>
    </AvatarGroup>
  );
}

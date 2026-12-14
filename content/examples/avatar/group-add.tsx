"use client";

import { useState } from "react";

import { Avatar, AvatarGroup } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";

const people = [
  "Ada Lovelace",
  "Grace Hopper",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Katherine Johnson",
  "Alan Turing",
];

// An avatar that is added to the group scales in. The ones it started with do not animate.
export default function AvatarGroupAddExample() {
  const [count, setCount] = useState(3);
  return (
    <div className="flex flex-col items-start gap-4">
      <AvatarGroup aria-label="Reviewers">
        {people.slice(0, count).map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={count >= people.length}
          onClick={() => setCount((value) => value + 1)}
        >
          Add reviewer
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={count <= 1}
          onClick={() => setCount((value) => value - 1)}
        >
          Remove
        </Button>
      </div>
    </div>
  );
}

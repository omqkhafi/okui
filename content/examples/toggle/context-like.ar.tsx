"use client";

import { FavouriteIcon } from "@hugeicons/core-free-icons";
import { useState } from "react";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";

// The name stays Like in both states. The count is for the eye, and the pressed state is announced.
export default function ToggleContextLikeExample() {
  const [liked, setLiked] = useState(false);
  const count = 41 + (liked ? 1 : 0);

  return (
    <Toggle
      variant="outline"
      pressed={liked}
      onPressedChange={setLiked}
      className="data-pressed:[&_svg]:fill-current"
    >
      <Icon icon={FavouriteIcon} />
      <span className="sr-only">إعجاب</span>
      <span aria-hidden="true">{count}</span>
    </Toggle>
  );
}

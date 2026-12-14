"use client";

import { useRef } from "react";

import { SwapButton } from "@/components/okui/swap-button";
import { BookmarkAddIcon } from "@/lib/okui/icons/bookmark-add";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The first press fails and every other one after it, so both endings can be seen.
export default function SwapButtonFailureExample() {
  const presses = useRef(0);

  async function save() {
    presses.current += 1;
    await wait(1000);
    if (presses.current % 2 === 1) throw new Error("Could not save");
  }

  return (
    <SwapButton
      variant="secondary"
      states={[
        { value: "add", label: "Add to library", icon: BookmarkAddIcon },
        { value: "added", label: "Added", tone: "success" },
      ]}
      errorText="Not saved, try again"
      onAction={save}
    />
  );
}

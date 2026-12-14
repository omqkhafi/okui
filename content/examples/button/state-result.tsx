"use client";

import { useRef } from "react";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStateResultExample() {
  // Every second press fails, so both results can be seen.
  const presses = useRef(0);

  async function publish() {
    presses.current += 1;
    await wait(1200);
    if (presses.current % 2 === 0) throw new Error("offline");
  }

  return (
    <Button
      loadingText="Publishing"
      successText="Published"
      errorText="Not published, try again"
      onClick={publish}
    >
      Publish post
    </Button>
  );
}

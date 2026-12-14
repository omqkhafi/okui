"use client";

import { useRef, useState } from "react";

import { SlideButton } from "@/components/okui/slide-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A rejected Promise shows the error, and the handle returns for another try. Here the first
// one fails.
export default function SlideButtonPendingExample() {
  const tries = useRef(0);
  const [word, setWord] = useState("Version 2.4 is ready");

  const deploy = async () => {
    await wait(1400);
    tries.current += 1;
    const failed = tries.current % 2 === 1;
    setWord(failed ? "The build did not pass. Slide again." : "Version 2.4 is live");
    if (failed) throw new Error("The build did not pass");
  };

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
      <p role="status" className="text-sm text-muted-foreground">
        {word}
      </p>
      <SlideButton
        label="Slide to deploy"
        successText="Deployed"
        errorText="Failed"
        onConfirm={deploy}
      />
    </div>
  );
}

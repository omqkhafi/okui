"use client";

import { useRef, useState } from "react";

import { SlideButton } from "@/components/okui/slide-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A rejected Promise shows the error, and the handle returns for another try. Here the first
// one fails.
export default function SlideButtonPendingArExample() {
  const tries = useRef(0);
  const [word, setWord] = useState("الإصدار 2.4 جاهز");

  const deploy = async () => {
    await wait(1400);
    tries.current += 1;
    const failed = tries.current % 2 === 1;
    setWord(failed ? "لم ينجح البناء. اسحب مجددًا." : "الإصدار 2.4 منشور");
    if (failed) throw new Error("The build did not pass");
  };

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
      <p role="status" className="text-sm text-muted-foreground">
        {word}
      </p>
      <SlideButton label="اسحب للنشر" successText="تم النشر" errorText="فشل" onConfirm={deploy} />
    </div>
  );
}

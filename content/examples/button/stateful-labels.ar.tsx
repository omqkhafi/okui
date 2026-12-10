"use client";

import { useRef } from "react";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Every second press fails, so both results can be seen.
export default function ButtonStatefulLabelsExample() {
  const presses = useRef(0);

  async function send() {
    presses.current += 1;
    await wait(1200);
    if (presses.current % 2 === 0) throw new Error("Could not send");
  }

  return (
    <Button
      variant="secondary"
      labels={{ loading: "جارٍ الإرسال", success: "أُرسلت الدعوة", error: "لم تُرسل، أعد المحاولة" }}
      onClick={send}
    >
      إرسال دعوة
    </Button>
  );
}

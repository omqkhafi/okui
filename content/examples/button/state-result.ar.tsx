"use client";

import { useRef } from "react";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Every second press fails, so both results can be seen.
export default function ButtonStateResultExample() {
  const presses = useRef(0);

  async function save() {
    presses.current += 1;
    await wait(1200);
    if (presses.current % 2 === 0) throw new Error("تعذّر الحفظ");
  }

  return (
    <Button loadingText="جارٍ الحفظ" successText="تم الحفظ" errorText="أعد المحاولة" onClick={save}>
      حفظ
    </Button>
  );
}

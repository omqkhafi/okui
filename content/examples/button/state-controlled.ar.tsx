"use client";

import { useState } from "react";

import { Button, type ButtonResultState } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStateControlledExample() {
  const [state, setState] = useState<ButtonResultState>("idle");

  async function save() {
    setState("loading");
    await wait(1200);
    setState("success");
    await wait(1500);
    setState("idle");
  }

  return (
    <Button state={state} loadingText="جارٍ الحفظ" successText="تم الحفظ" onClick={save}>
      حفظ
    </Button>
  );
}

"use client";

import { useRef } from "react";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonUseLoadingExample() {
  // تفشل الضغطة الأولى وتنجح التالية.
  const sends = useRef(0);

  async function send() {
    sends.current += 1;
    await wait(1200);
    if (sends.current % 2 === 1) throw new Error("offline");
  }

  return (
    <Button
      loadingText="جارٍ الإرسال"
      successText="أُرسلت"
      errorText="لم تُرسل، أعد المحاولة"
      onClick={send}
    >
      إرسال الرسالة
    </Button>
  );
}

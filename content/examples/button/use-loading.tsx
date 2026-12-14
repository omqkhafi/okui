"use client";

import { useRef } from "react";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonUseLoadingExample() {
  // The first press fails, the next one works.
  const sends = useRef(0);

  async function send() {
    sends.current += 1;
    await wait(1200);
    if (sends.current % 2 === 1) throw new Error("offline");
  }

  return (
    <Button loadingText="Sending" successText="Sent" errorText="Not sent, try again" onClick={send}>
      Send message
    </Button>
  );
}

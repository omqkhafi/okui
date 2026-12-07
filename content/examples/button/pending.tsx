"use client";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonPendingExample() {
  return <Button onClick={() => wait(1500)}>Save</Button>;
}

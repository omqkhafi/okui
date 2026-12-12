"use client";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulLoadingTextExample() {
  return (
    <Button variant="outline" loadingText="Exporting" onClick={() => wait(1800)}>
      Export report
    </Button>
  );
}

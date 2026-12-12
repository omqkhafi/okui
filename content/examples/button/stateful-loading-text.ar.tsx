"use client";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulLoadingTextExample() {
  return (
    <Button variant="outline" loadingText="جارٍ التصدير" onClick={() => wait(1800)}>
      تصدير التقرير
    </Button>
  );
}

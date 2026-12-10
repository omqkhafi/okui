"use client";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulOverviewExample() {
  return (
    <Button loadingText="Saving" successText="Saved" onClick={() => wait(1500)}>
      Save changes
    </Button>
  );
}

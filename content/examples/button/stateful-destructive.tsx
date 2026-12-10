"use client";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulDestructiveExample() {
  return (
    <Button
      variant="destructive"
      loadingText="Deleting"
      successText="Deleted"
      onClick={() => wait(1500)}
    >
      Delete project
    </Button>
  );
}

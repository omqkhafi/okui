"use client";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulDestructiveExample() {
  return (
    <Button
      variant="destructive"
      loadingText="جارٍ الحذف"
      successText="تم الحذف"
      onClick={() => wait(1500)}
    >
      حذف المشروع
    </Button>
  );
}

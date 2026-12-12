"use client";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulOverviewExample() {
  return (
    <Button loadingText="جارٍ الحفظ" successText="تم الحفظ" onClick={() => wait(1500)}>
      حفظ التغييرات
    </Button>
  );
}

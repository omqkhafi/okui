"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { InlineEdit } from "@/components/okui/inline-edit";

function rename(name: string, fail: boolean) {
  return new Promise<void>((resolve, reject) => {
    setTimeout(() => (fail ? reject(new Error("رفض الخادم الاسم")) : resolve()), 1200);
  });
}

export default function InlineEditOptimisticExample() {
  const [fail, setFail] = useState(true);
  return (
    <div className="flex flex-col items-start gap-3">
      <InlineEdit
        optimistic
        label="اسم المشروع"
        defaultValue="تطبيق أطلس"
        onSave={(next) => rename(next, fail)}
      />
      <Button size="sm" variant="secondary" aria-pressed={fail} onClick={() => setFail(!fail)}>
        {fail ? "الحفظ يفشل" : "الحفظ ينجح"}
      </Button>
    </div>
  );
}

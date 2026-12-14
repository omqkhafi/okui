"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { InlineEdit } from "@/components/okui/inline-edit";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A server that answers after a second, and fails when it is told to.
function rename(name: string, fail: boolean) {
  return new Promise<void>((resolve, reject) => {
    setTimeout(() => (fail ? reject(new Error("تعذّر حفظ الاسم")) : resolve()), 1000);
  });
}

export default function InlineEditAsyncExample() {
  const outcome = useOutcome(); // @outcome
  const [fail, setFail] = useState(false);
  return (
    <div className="flex flex-col items-start gap-3">
      <InlineEdit
        label="اسم المشروع"
        defaultValue="تطبيق أطلس"
        onSave={(next) => rename(next, fail)}
        onValueChange={outcome} // @outcome
      />
      <Button size="sm" variant="secondary" aria-pressed={fail} onClick={() => setFail(!fail)}>
        {fail ? "الحفظ التالي سيفشل" : "اجعل الحفظ التالي يفشل"}
      </Button>
    </div>
  );
}

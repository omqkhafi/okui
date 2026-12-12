"use client";

import { useState } from "react";

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";

// The height animates from zero to the measured content. onOpenChangeComplete runs after the
// animation has finished, so a follow-up (a scroll, a focus) can wait for the final size.
export default function CollapsibleAnimationExample() {
  const [status, setStatus] = useState("بالانتظار");

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Collapsible
        variant="outline"
        onOpenChange={() => setStatus("جارٍ التحريك…")}
        onOpenChangeComplete={(open) => setStatus(open ? "انتهى الفتح" : "انتهى الإغلاق")}
      >
        <CollapsibleTrigger>الإصدار 2.4</CollapsibleTrigger>
        <CollapsiblePanel>
          <ul className="flex list-disc flex-col gap-1 ps-4">
            <li>يطابق البحث محتوى الملفات.</li>
            <li>تتذكر الروابط المشاركة مجلدها.</li>
            <li>تُستأنف الرفوعات بعد انقطاع الاتصال.</li>
          </ul>
        </CollapsiblePanel>
      </Collapsible>
      <p role="status" className="text-xs text-muted-foreground">
        {status}
      </p>
    </div>
  );
}

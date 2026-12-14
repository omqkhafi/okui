"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { Toaster, useToaster } from "@/components/okui/toast";

const notifications = [
  { title: "تم إنشاء الحدث", description: "الجمعة ١٢ يونيو الساعة ١٠:٠٠ صباحًا" },
  { title: "أُرسلت الرسالة" },
  { title: "انضم هلال الغانم", description: "يمكنه الآن تعديل خطة الإطلاق." },
  { title: "حُفظت التغييرات" },
  { title: "أُرسلت الفاتورة", description: "هلال الغانم · ٢٤٠٫٠٠ ر.س" },
  { title: "تم رفع الصور" },
];

// Older toasts sit behind the newest as thin edges. The stack opens while the pointer or focus is in
// it, or always with `expanded`. `maxVisible` is how many show at once; the rest wait, and their
// timers start when they show.
export default function ToastStackingExample() {
  const toast = useToaster();
  const [expanded, setExpanded] = React.useState(false);
  const count = React.useRef(0);

  return (
    <div className="flex flex-col items-start gap-3">
      <Label>
        <Switch checked={expanded} onCheckedChange={setExpanded} />
        مفتوحة دائمًا
      </Label>
      <Button
        variant="secondary"
        onClick={() => toast(notifications[count.current++ % notifications.length]!)}
      >
        إضافة إشعار
      </Button>
      <Toaster toaster={toast} maxVisible={4} expanded={expanded} />
    </div>
  );
}

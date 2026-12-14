"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { SkeletonRegion } from "@/components/okui/skeleton-region";

// يبقي `delay` الهيكل غير مرئي بعدد الميلي ثانية هذا. فالتحميل الذي ينتهي قبله لا يُظهر كتلة
// إطلاقًا، والأطول يُظهره. والحالة موجودة في الصفحة منذ البداية.
export default function SkeletonDelayExample() {
  const [loading, setLoading] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const load = (milliseconds: number) => {
    clearTimeout(timer.current);
    setLoading(true);
    timer.current = setTimeout(() => setLoading(false), milliseconds);
  };

  React.useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" disabled={loading} onClick={() => load(200)}>
          تحميل سريع
        </Button>
        <Button size="sm" variant="secondary" disabled={loading} onClick={() => load(1800)}>
          تحميل بطيء
        </Button>
      </div>
      <SkeletonRegion lines={2} delay={400} loading={loading} label="جارٍ تحميل التقرير">
        <p className="text-sm text-muted-foreground">التقرير جاهز: شُحن 12 طلبًا اليوم.</p>
      </SkeletonRegion>
    </div>
  );
}

"use client";

import * as React from "react";

import { Avatar } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import { SkeletonRegion } from "@/components/okui/skeleton-region";

// تعرض SkeletonRegion الهيكل ما دام `loading` صحيحًا. وعندما يصير خاطئًا يتلاشى الهيكل ويظهر
// المحتوى مرتفعًا قليلًا، ويتدرج الارتفاع إلى ارتفاع المحتوى. المنطقة `aria-busy` وحالة واحدة
// تقول «جارٍ التحميل» ثم «تم».
export default function SkeletonSwapExample() {
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Button
        size="sm"
        variant="secondary"
        className="self-start"
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        إعادة التحميل
      </Button>
      <SkeletonRegion avatar lines={3} loading={loading} label="جارٍ تحميل الملخص">
        <div className="flex items-start gap-3">
          <Avatar name="سارة العتيبي" size="lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-sm font-medium">إطلاق الربع الأول</span>
            <p className="text-sm text-muted-foreground">
              شاركت سارة المراجعة الأخيرة للتفاعلات. ثلاثة ملفات جاهزة للمراجعة، والملاحظات في المحادثة.
            </p>
          </div>
        </div>
      </SkeletonRegion>
    </div>
  );
}

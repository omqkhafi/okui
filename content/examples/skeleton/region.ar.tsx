"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Skeleton } from "@/components/okui/skeleton";

// منطقة التحميل: الحاوية `aria-busy`، والهياكل داخلها مخفية، وعنصر حالة واحد يقولها مرة واحدة.
// يبقى عنصر الحالة في الصفحة ويتغير نصه مع الحالة.
export default function SkeletonRegionExample() {
  const [loading, setLoading] = React.useState(true);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Button
        size="sm"
        variant="secondary"
        className="self-start"
        onClick={() => setLoading((v) => !v)}
      >
        {loading ? "إنهاء التحميل" : "تحميل مرة أخرى"}
      </Button>
      <section aria-busy={loading} aria-labelledby="region-title" className="flex flex-col gap-2">
        <h3 id="region-title" className="text-sm font-medium">
          النشاط الأخير
        </h3>
        <p role="status" className="sr-only">
          {loading ? "جارٍ تحميل النشاط الأخير" : "تم تحميل النشاط الأخير"}
        </p>
        {loading ? (
          <>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </>
        ) : (
          <p className="text-sm text-muted-foreground">اكتملت ثلاث مهام اليوم.</p>
        )}
      </section>
    </div>
  );
}

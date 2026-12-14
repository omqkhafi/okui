"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Skeleton } from "@/components/okui/skeleton";
import { SkeletonRegion } from "@/components/okui/skeleton-region";

// `fallback` هيكل من تصميمك لتخطيط ليس أسطرًا وصورة شخصية: هنا كتلة وسائط وعنوان وسطر. وتتولى
// المنطقة التبديل والحالة والارتفاع.
export default function SkeletonCustomExample() {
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
      <SkeletonRegion
        loading={loading}
        label="جارٍ تحميل المقال"
        fallback={
          <div className="flex flex-col gap-3">
            <Skeleton className="aspect-video w-full rounded-(--ok-radius-surface)" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
          </div>
        }
      >
        <Card>
          <CardHeader>
            <CardTitle>التصميم للاتصالات البطيئة</CardTitle>
            <CardDescription>قراءة خمس دقائق</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            اعرض شكل الصفحة أولًا، ثم دع المحتوى يأخذ مكانه.
          </CardContent>
        </Card>
      </SkeletonRegion>
    </div>
  );
}

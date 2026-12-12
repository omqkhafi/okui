"use client";

import { ShoppingCart01Icon } from "@hugeicons/core-free-icons";
import * as React from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Separator } from "@/components/okui/separator";
import { Skeleton } from "@/components/okui/skeleton";

const lines = [
  { name: "طقم قهوة مقطّرة من السيراميك", detail: "أبيض مطفأ، فنجانان", price: "189.00 ر.س" },
  { name: "مئزر من الكتان", detail: "رملي، مقاس واحد", price: "95.00 ر.س" },
];

// An order summary while it loads. Every block has the size of what replaces it, so nothing moves
// when the data arrives: a 20 px title, a 48 px thumbnail, a 16 px detail line, the 32 px button.
// The card is `aria-busy` and one status element says it once.
export default function SkeletonContextOrderExample() {
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Button
        size="sm"
        variant="outline"
        className="self-start"
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        إعادة تحميل الطلب
      </Button>
      <Card aria-busy={loading}>
        <p role="status" className="sr-only">
          {loading ? "جارٍ تحميل الطلب" : "تم تحميل الطلب"}
        </p>
        <CardHeader>
          {loading ? (
            <>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-5 w-28" />
            </>
          ) : (
            <>
              <CardTitle>الطلب 4821</CardTitle>
              <CardDescription>تم الطلب في 12 مارس</CardDescription>
              <CardAction>
                <Badge variant="success">تم الشحن</Badge>
              </CardAction>
            </>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {lines.map((line) => (
            <div key={line.name} className="flex items-center gap-3">
              {loading ? (
                <>
                  <Skeleton className="size-12 shrink-0" />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </>
              ) : (
                <>
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-(--ok-radius-control) bg-muted text-muted-foreground">
                    <Icon icon={ShoppingCart01Icon} />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <span className="text-sm font-medium">{line.name}</span>
                    <span className="text-sm text-muted-foreground">{line.detail}</span>
                  </div>
                  <span className="text-sm tabular-nums">{line.price}</span>
                </>
              )}
            </div>
          ))}
          <Separator />
          <div className="flex items-center justify-between text-sm font-medium">
            {loading ? (
              <>
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-20" />
              </>
            ) : (
              <>
                <span>المجموع</span>
                <span className="tabular-nums">284.00 ر.س</span>
              </>
            )}
          </div>
        </CardContent>
        <CardFooter>
          {loading ? (
            <Skeleton className="h-(--ok-control-md) w-32" />
          ) : (
            <Button>تتبّع الشحنة</Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

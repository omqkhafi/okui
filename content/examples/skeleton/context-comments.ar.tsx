"use client";

import * as React from "react";

import { Avatar } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Separator } from "@/components/okui/separator";
import { Skeleton } from "@/components/okui/skeleton";

const comments = [
  {
    name: "عمر خالد",
    time: "قبل ساعتين",
    author: true,
    text: "شكرًا على ملاحظاتكم المبكرة. ستصدر تجربة الانضمام الجديدة يوم الخميس.",
  },
  {
    name: "نورة صالح",
    time: "أمس",
    author: false,
    text: "الخطوة الثانية أوضح بكثير الآن. هل يمكن أن يعرض شريط التقدم أسماء الخطوات؟",
  },
];

// A comment thread while it loads. An avatar, a name and a time, two lines of text and the row of
// actions each get a block of their size, so the thread does not grow when the comments arrive.
export default function SkeletonContextCommentsExample() {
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
        variant="secondary"
        className="self-start"
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        إعادة تحميل التعليقات
      </Button>
      <Card aria-busy={loading}>
        <p role="status" className="sr-only">
          {loading ? "جارٍ تحميل التعليقات" : "تم تحميل التعليقات"}
        </p>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            التعليقات
            {loading ? null : <Badge variant="secondary">2</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {comments.map((comment, index) => (
            <React.Fragment key={comment.name}>
              {index > 0 ? <Separator /> : null}
              <div className="flex gap-3">
                {loading ? (
                  <>
                    <Skeleton className="size-(--ok-avatar-md) shrink-0 rounded-(--ok-radius-avatar)" />
                    <div className="flex flex-1 flex-col gap-2">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-(--ok-control-sm) w-16" />
                    </div>
                  </>
                ) : (
                  <>
                    <Avatar name={comment.name} />
                    <div className="flex flex-1 flex-col gap-1">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium">{comment.name}</span>
                        {comment.author ? <Badge variant="secondary">الكاتب</Badge> : null}
                        <span className="text-muted-foreground">{comment.time}</span>
                      </div>
                      <p className="text-sm">{comment.text}</p>
                      <Button size="sm" variant="ghost" className="self-start">
                        رد
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </React.Fragment>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

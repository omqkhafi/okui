"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { HoldButton } from "@/components/okui/hold-button";

const FILES = ["الشعار القديم.zip", "مسودة الفاتورة.pdf", "ملاحظات الاجتماع.txt"];

// Emptying the trash cannot be undone, so it takes a hold. The list is on screen, so it answers
// in place: no toast.
export default function HoldButtonOverviewArExample() {
  const [empty, setEmpty] = useState(false);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>سلة المحذوفات</CardTitle>
        <CardDescription>تبقى الملفات هنا حتى تفرغها.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul aria-label="سلة المحذوفات" className="flex min-h-32 flex-col gap-2 text-sm">
          {empty ? (
            <li className="flex flex-1 items-center justify-center rounded-(--ok-radius-control) bg-destructive/10 text-muted-foreground">
              السلة فارغة
            </li>
          ) : (
            FILES.map((file) => (
              <li key={file} className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2">
                {file}
              </li>
            ))
          )}
        </ul>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        {empty ? (
          <Button variant="ghost" onClick={() => setEmpty(false)}>
            ابدأ من جديد
          </Button>
        ) : null}
        <HoldButton
          variant="destructive"
          disabled={empty}
          successText="أُفرغت"
          onHold={() => setEmpty(true)}
        >
          إفراغ السلة
        </HoldButton>
      </CardFooter>
    </Card>
  );
}

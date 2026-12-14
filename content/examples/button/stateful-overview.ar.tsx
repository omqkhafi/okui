"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Textarea } from "@/components/okui/textarea";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulOverviewExample() {
  const [version, setVersion] = useState(1);
  // يتلوّن الصف ما دام العدد فوق الصفر، ويعود إلى لونه بعد ثانيتين.
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(0), 2000);
    return () => clearTimeout(timer);
  }, [flash]);

  async function save() {
    await wait(1500);
    setVersion((value) => value + 1);
    setFlash((count) => count + 1);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>ملخص الاجتماع</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Textarea
          className="w-full"
          aria-label="ملخص الاجتماع"
          defaultValue="نطلق التصدير الجديد يوم الأحد."
        />
        <p
          role="status"
          className={`flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none ${flash ? "bg-success/15" : "bg-muted/50"}`}
        >
          <span>
            النسخة <span className="tabular-nums">{version}</span>
          </span>
          {flash ? <span className="font-medium text-success">تم الحفظ</span> : null}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button loadingText="جارٍ الحفظ" successText="تم الحفظ" onClick={save}>
          حفظ التغييرات
        </Button>
      </CardFooter>
    </Card>
  );
}

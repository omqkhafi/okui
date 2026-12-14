"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStateResultExample() {
  // Every second press fails, so both results can be seen.
  const presses = useRef(0);
  const [live, setLive] = useState(0);
  // يتلوّن الصف ما دام العدد فوق الصفر، ويعود إلى لونه بعد ثانيتين.
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(0), 2000);
    return () => clearTimeout(timer);
  }, [flash]);

  async function publish() {
    presses.current += 1;
    await wait(1200);
    if (presses.current % 2 === 0) throw new Error("offline");
    setLive((value) => value + 1);
    setFlash((count) => count + 1);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>ملاحظات إصدار الربيع</CardTitle>
        <CardDescription>الضغطة الثانية تفشل: اضغط مجددًا للإعادة.</CardDescription>
      </CardHeader>
      <CardContent>
        <p
          role="status"
          className={`flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none ${flash ? "bg-success/15" : "bg-muted/50"}`}
        >
          <span>{live ? `النسخة المنشورة ${live}` : "لم تُنشر بعد"}</span>
          {flash ? <span className="font-medium text-success">نُشرت</span> : null}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          loadingText="جارٍ النشر"
          successText="نُشرت"
          errorText="لم تُنشر، أعد المحاولة"
          onClick={publish}
        >
          نشر المنشور
        </Button>
      </CardFooter>
    </Card>
  );
}

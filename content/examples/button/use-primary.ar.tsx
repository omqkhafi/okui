"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

const STATUS = {
  draft: { text: "مسودة، لا يقرؤها غيرك", tint: "bg-muted/50" },
  later: { text: "مجدولة لغد", tint: "bg-warning/15" },
  published: { text: "منشورة، يقرؤها الجميع", tint: "bg-success/15" },
};

export default function ButtonUsePrimaryExample() {
  const [status, setStatus] = useState<keyof typeof STATUS>("draft");
  // يتلوّن الصف ما دام العدد فوق الصفر، ويعود إلى لونه بعد ثانيتين.
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(0), 2000);
    return () => clearTimeout(timer);
  }, [flash]);

  function move(next: keyof typeof STATUS) {
    setStatus(next);
    setFlash((count) => count + 1);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>ملاحظات إصدار الربيع</CardTitle>
        <CardDescription>إجراء أساسي واحد، وبجانبه إجراء هادئ.</CardDescription>
      </CardHeader>
      <CardContent>
        <p
          role="status"
          className={`rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none ${flash ? STATUS[status].tint : "bg-muted/50"}`}
        >
          {STATUS[status].text}
        </p>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="ghost" onClick={() => move(status === "published" ? "draft" : "later")}>
          {status === "published" ? "إعادة إلى المسودة" : "لاحقًا"}
        </Button>
        <Button
          disabled={status === "published"}
          focusableWhenDisabled
          onClick={() => move("published")}
        >
          نشر المقال
        </Button>
      </CardFooter>
    </Card>
  );
}

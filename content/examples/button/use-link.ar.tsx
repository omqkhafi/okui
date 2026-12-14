"use client";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Toaster, useToaster } from "@/components/okui/toast";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonUseLinkExample() {
  // The email arrives elsewhere, so a toast says it left.
  const toaster = useToaster();

  async function send() {
    await wait(1000);
    toaster.success("رمز جديد في طريقه إليك.");
  }

  return (
    <>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>تحقق من بريدك</CardTitle>
          <CardDescription>أرسلنا رمزًا إلى sara@example.com.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            لم يصلك الرمز؟{" "}
            <Button variant="link" className="h-auto p-0" loadingText="جارٍ الإرسال" onClick={send}>
              أعد إرساله
            </Button>
          </p>
        </CardContent>
      </Card>
      <Toaster toaster={toaster} aria-label="رسائل البريد" />
    </>
  );
}

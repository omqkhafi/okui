"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Toaster, useToaster } from "@/components/okui/toast";
import { MailIcon } from "@/lib/okui/icons/mail";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonUseFullWidthExample() {
  const [email, setEmail] = useState("sara@example.com");
  // Both results happen out of sight, so each answers with a toast.
  const toaster = useToaster();

  async function signIn() {
    await wait(1200);
    toaster.success("تم تسجيل دخولك.");
  }

  return (
    <>
      <Card className="w-full max-w-xs">
        <CardHeader>
          <CardTitle>تسجيل الدخول</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Input
            className="w-full"
            type="email"
            aria-label="البريد الإلكتروني"
            value={email}
            onValueChange={(value) => setEmail(value)}
          />
          <Button size="lg" fullWidth loadingText="جارٍ الدخول" onClick={signIn}>
            تسجيل الدخول
          </Button>
          <Button
            size="lg"
            variant="secondary"
            fullWidth
            onClick={() => toaster("الرابط في طريقه إليك", { description: email })}
          >
            <Icon icon={MailIcon} data-icon="inline-start" />
            أرسل لي رابطًا
          </Button>
        </CardContent>
      </Card>
      <Toaster toaster={toaster} aria-label="رسائل تسجيل الدخول" />
    </>
  );
}

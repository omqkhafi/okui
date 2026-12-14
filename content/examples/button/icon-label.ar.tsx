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
import { Icon } from "@/components/okui/icon";
import { Toaster, useToaster } from "@/components/okui/toast";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { MailIcon } from "@/lib/okui/icons/mail";

const STEPS = ["راجع الأرقام.", "أضف ملاحظاتك.", "اختر من يستلمه."];

export default function ButtonIconLabelExample() {
  const [step, setStep] = useState(0);
  // A file and an email leave the page, so they answer with a toast. The step changes in place.
  const toaster = useToaster();

  return (
    <>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>التقرير الشهري</CardTitle>
          <CardDescription>
            الخطوة <span className="tabular-nums">{step + 1}</span> من 3
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p role="status" className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2 text-sm">
            {STEPS[step]}
          </p>
        </CardContent>
        <CardFooter className="flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={() => toaster.success("نُزّل report.pdf")}>
            <Icon icon={DownloadIcon} data-icon="inline-start" />
            تنزيل التقرير
          </Button>
          <Button variant="secondary" onClick={() => toaster.success("أُرسل إلى الفريق")}>
            <Icon icon={MailIcon} data-icon="inline-start" />
            إرسال بالبريد
          </Button>
          <Button onClick={() => setStep((value) => (value + 1) % STEPS.length)}>
            متابعة
            <Icon icon={ChevronRightIcon} data-icon="inline-end" />
          </Button>
        </CardFooter>
      </Card>
      <Toaster toaster={toaster} aria-label="رسائل التقرير" />
    </>
  );
}

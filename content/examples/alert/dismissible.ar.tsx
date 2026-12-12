"use client";

import { useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";

export default function AlertDismissibleExample() {
  const [status, setStatus] = useState("");

  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert tone="info" dismissible onOpenChange={() => setStatus("أُغلق بالزر.")}>
        <AlertTitle>نصيحة: اضغط / للبحث</AlertTitle>
        <AlertDescription>أغلق هذا التنبيه فيصعد النص أسفله ليملأ مكانه.</AlertDescription>
      </Alert>
      <Alert tone="success" variant="solid" dismissible>
        <AlertTitle>اكتمل النسخ الاحتياطي</AlertTitle>
        <AlertDescription>أغلقه متى شئت: يتبع الزر ألوان التعبئة.</AlertDescription>
      </Alert>
      <p className="text-sm text-muted-foreground">هذا النص جزء من الصفحة، يقع تحت التنبيه.</p>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {status}
      </p>
    </div>
  );
}

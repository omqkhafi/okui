"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/okui/alert";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function AlertDismissibleExample() {
  const outcome = useOutcome(); // @outcome

  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <Alert
        tone="info"
        dismissible
        onOpenChange={(open) => outcome({ open })} // @outcome
      >
        <AlertTitle>نصيحة: اضغط / للبحث</AlertTitle>
        <AlertDescription>أغلق هذا التنبيه فيصعد النص أسفله ليملأ مكانه.</AlertDescription>
      </Alert>
      <Alert tone="success" variant="solid" dismissible>
        <AlertTitle>اكتمل النسخ الاحتياطي</AlertTitle>
        <AlertDescription>أغلقه متى شئت: يتبع الزر ألوان التعبئة.</AlertDescription>
      </Alert>
      <p className="text-sm text-muted-foreground">هذا النص جزء من الصفحة، يقع تحت التنبيه.</p>
    </div>
  );
}

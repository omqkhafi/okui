"use client";

import {
  Alert,
  AlertAction,
  AlertActions,
  AlertDescription,
  AlertTitle,
} from "@/components/okui/alert";

export default function AlertContextBillingExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-4">
      <Alert tone="warning" dismissible>
        <AlertTitle>بطاقتك توشك على الانتهاء</AlertTitle>
        <AlertDescription>
          تنتهي بطاقتك المنتهية بـ 4242 في الأول من مارس. حدّثها لتبقى باقتك فعّالة.
        </AlertDescription>
        <AlertActions>
          <AlertAction>تحديث وسيلة الدفع</AlertAction>
        </AlertActions>
      </Alert>
      <div className="flex flex-col gap-1 rounded-(--ok-radius-surface) border border-border p-4 text-sm">
        <span className="font-medium">باقة الفريق</span>
        <span className="text-muted-foreground">12 مقعدًا، تُدفع شهريًا</span>
      </div>
    </div>
  );
}

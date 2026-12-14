"use client";

import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { ConfirmButton } from "@/components/okui/confirm-button";
import { Icon } from "@/components/okui/icon";
import { TrashIcon } from "@/lib/okui/icons/trash";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ConfirmButtonDangerZoneExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>إعادة تصميم نورثويند</CardTitle>
        <CardDescription>الحذف يزيل ملفاته وسجله.</CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        <ConfirmButton
          variant="destructive"
          label="حذف المشروع"
          icon={<Icon icon={TrashIcon} />}
          prompt="نحذفه؟"
          confirmLabel="حذف"
          pendingLabel="جارٍ الحذف…"
          doneLabel="تم الحذف"
          onConfirm={() => wait(1200)}
        />
      </CardFooter>
    </Card>
  );
}

"use client";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Input } from "@/components/okui/input";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonUseOverviewExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>اسم مساحة العمل</CardTitle>
        <CardDescription>يظهر هذا الاسم لكل من تدعوه.</CardDescription>
      </CardHeader>
      <CardContent>
        <Input className="w-full" aria-label="اسم مساحة العمل" defaultValue="استوديو التصميم" />
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="ghost">إلغاء</Button>
        <Button loadingText="جارٍ الحفظ" successText="تم الحفظ" onClick={() => wait(1200)}>
          حفظ التغييرات
        </Button>
      </CardFooter>
    </Card>
  );
}

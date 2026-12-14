"use client";

import { Button } from "@/components/okui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulDestructiveExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>حذف المشروع</CardTitle>
        <CardDescription>تُحذف معه ملفاته وسجله.</CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        <Button
          variant="destructive"
          loadingText="جارٍ الحذف"
          successText="تم الحذف"
          onClick={() => wait(1500)}
        >
          حذف المشروع
        </Button>
      </CardFooter>
    </Card>
  );
}

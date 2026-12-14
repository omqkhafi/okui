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

export default function ButtonStatefulUseExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>الاسم الظاهر</CardTitle>
        <CardDescription>يظهر بجانب تعليقاتك.</CardDescription>
      </CardHeader>
      <CardContent>
        <Input className="w-full" aria-label="الاسم الظاهر" defaultValue="سارة حداد" />
      </CardContent>
      <CardFooter className="justify-end">
        <Button loadingText="جارٍ الحفظ" successText="تم الحفظ" onClick={() => wait(1500)}>
          حفظ
        </Button>
      </CardFooter>
    </Card>
  );
}

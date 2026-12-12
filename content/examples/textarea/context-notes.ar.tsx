"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Textarea } from "@/components/okui/textarea";

const draft = "جدول الأعمال\n- مراجعة قائمة الإطلاق\n- تحديد موعد الإصدار\n- توزيع المتابعات";

// A notes card. The bare variant is the text alone, so the Card is the box that the person sees,
// and it draws the focus with `focus-within`.
export default function TextareaContextNotesExample() {
  const [value, setValue] = useState(draft);
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <Card className="w-full max-w-md focus-within:ring-2 focus-within:ring-ring">
      <CardHeader>
        <CardTitle as="h3">ملاحظات الاجتماع</CardTitle>
      </CardHeader>
      <CardContent>
        <Textarea
          fullWidth
          variant="bare"
          aria-label="ملاحظات الاجتماع"
          placeholder="اكتب ملاحظاتك"
          value={value}
          onValueChange={setValue}
        />
      </CardContent>
      <CardFooter className="justify-between text-sm text-muted-foreground">
        <span>{words} كلمة</span>
        <Button variant="ghost" size="sm" disabled={!value} onClick={() => setValue("")}>
          مسح
        </Button>
      </CardFooter>
    </Card>
  );
}

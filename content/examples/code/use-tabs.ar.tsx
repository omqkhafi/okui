"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Code } from "@/components/okui/code";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

const FILES = {
  "button.tsx": `<Button variant="secondary">حفظ التغييرات</Button>`,
  "badge.tsx": `<Badge variant="secondary">جديد</Badge>`,
  "kbd.tsx": `<Kbd>Ctrl K</Kbd>`,
} as const;

export default function CodeUseTabsExample() {
  const [file, setFile] = useState<keyof typeof FILES>("button.tsx");
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>أمثلة بحسب الملف</CardTitle>
        <CardDescription>
          يحمل الرأس تبويبات من صنعك. اختر واحدًا فيظهر الكود بتلاشٍ وتتبع الكتلة ارتفاعه.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Code
          code={FILES[file]}
          filename={file}
          wrap
          variant="bare"
          header={
            <Segmented
              aria-label="الملف"
              size="sm"
              className="bg-transparent"
              value={file}
              onValueChange={(value) => value && setFile(value as keyof typeof FILES)}
            >
              {Object.keys(FILES).map((name) => (
                <SegmentedItem key={name} value={name} className="font-mono">
                  {name}
                </SegmentedItem>
              ))}
            </Segmented>
          }
        />
      </CardContent>
    </Card>
  );
}

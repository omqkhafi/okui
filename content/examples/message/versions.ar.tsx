"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Message,
  MessageActions,
  MessageBranches,
  MessageContent,
  MessageCopy,
} from "@/components/okui/message";

const VERSIONS = [
  "حوّل المجموع مرة واحدة حيث تُقرأ القيمة.",
  "عرّف الحقل رقمًا في المخطط، فلا يصل نصًّا أبدًا.",
  "كلاهما يصلح. فضّل المخطط: يصلح كل موضع يقرأ الحقل.",
];

// الدور الذي أُعيد توليده له نسخ. تتجه الأسهم باتجاه القراءة، وليس للأولى رجوع ولا للأخيرة تقدّم، ويُقال الموضع «النسخة 2 من 3».
export default function MessageVersionsExample() {
  const [index, setIndex] = useState(0);
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>النسخ</CardTitle>
        <CardDescription>تنقّل بين الإجابات عن سؤال واحد.</CardDescription>
      </CardHeader>
      <CardContent>
        <Message from="assistant">
          <MessageContent>{VERSIONS[index]}</MessageContent>
          <MessageActions reveal="always">
            <MessageBranches count={VERSIONS.length} index={index} onIndexChange={setIndex} />
            <MessageCopy text={VERSIONS[index] ?? ""} />
          </MessageActions>
        </Message>
      </CardContent>
    </Card>
  );
}

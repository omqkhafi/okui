"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Markdown } from "@/components/okui/markdown";

const REPLY = `لبثّ رد مرّر النص حتى الآن مع \`streaming\`.

- **علامة** مفتوحة تُغلق وحدها
- يعرض [الرابط](https://example.com/docs) نصه إلى أن يصل العنوان

\`\`\`ts
const reply = await ask(question);
\`\`\`

لا شيء يومض: لا تظهر العلامات أبدًا.`;

// يصل النص بضعة أحرف في كل مرة. وما دام `streaming` فآخر كتلة تُرسم كأن ما فُتح فيها قد أُغلق، وتقول كتلة الكود إنها ما زالت تُكتب.
export default function MarkdownStreamingExample() {
  const [length, setLength] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setLength((value) => {
        if (value >= REPLY.length) {
          setRunning(false);
          return value;
        }
        return value + 3;
      });
    }, 40);
    return () => clearInterval(timer);
  }, [running]);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>البثّ</CardTitle>
        <CardDescription>اضغط تشغيل وشاهد النص يصل.</CardDescription>
      </CardHeader>
      <CardContent className="min-h-72">
        <Markdown size="sm" streaming={running}>
          {REPLY.slice(0, length)}
        </Markdown>
      </CardContent>
      <CardFooter>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setLength(0);
            setRunning(true);
          }}
        >
          {length === 0 ? "تشغيل" : "تشغيل من جديد"}
        </Button>
      </CardFooter>
    </Card>
  );
}

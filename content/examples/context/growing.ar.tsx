"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Context } from "@/components/okui/context";

// مرّر `used` الجديد كلما كبرت المحادثة. تتحرك الحلقة؛ ومع تقليل الحركة تقفز.
export default function ContextGrowingExample() {
  const [used, setUsed] = useState(110_000);
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>وهي تمتلئ</CardTitle>
        <CardDescription>اضغط الزر لتزيد المحادثة وشاهد الحلقة تتغير.</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-end">
        <Context
          used={used}
          limit={200_000}
          usage={{ input: Math.round(used * 0.8), output: Math.round(used * 0.2) }}
        />
      </CardContent>
      <CardFooter className="gap-2">
        <Button variant="secondary" size="sm" onClick={() => setUsed((value) => value + 20_000)}>
          أضف 20 ألف رمز
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setUsed(110_000)}>
          ابدأ من جديد
        </Button>
      </CardFooter>
    </Card>
  );
}

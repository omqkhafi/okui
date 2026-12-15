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
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceTitle,
} from "@/components/okui/trace";
import { SparklesIcon } from "@/lib/okui/icons/sparkles";

// يفتح `running` الصف ما دام العمل جاريًا ويطويه عند توقفه، فيرى القارئ الفكرة تصل ويجدها مطويّة عند انتهائها. اضغط الصف أثناء الجريان فيبقى اختيارك بعد ذلك.
export default function TraceFollowExample() {
  const [running, setRunning] = useState(false);
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>التفكير</CardTitle>
        <CardDescription>يتبع الصف العمل حتى تضغطه.</CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceItem>
            <TraceCollapsible running={running}>
              <TraceCollapsibleTrigger>
                <TraceLine status={running ? "running" : undefined}>
                  <TraceIcon icon={SparklesIcon} />
                  <TraceTitle>{running ? "يفكّر" : "فكّر"}</TraceTitle>
                  {running ? null : <TraceDescription>4 ث</TraceDescription>}
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                للسؤال جزءان، فأجيب عن الثاني أولًا: هو ما يحدد كيف يُقرأ الأول.
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </TraceItem>
        </Trace>
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={() => setRunning((value) => !value)}>
          {running ? "إنهاء" : "ابدأ التفكير"}
        </Button>
      </CardFooter>
    </Card>
  );
}

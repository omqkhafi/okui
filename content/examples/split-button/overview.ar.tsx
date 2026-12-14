"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import type { MenuData } from "@/components/okui/menu";
import { SplitButton } from "@/components/okui/split-button";

// The main action, and its near alternatives behind the chevron. A destructive one is red and is
// marked for an agent to ask a person first.
const ITEMS: MenuData = [
  { value: "notify", label: "نشر مع إشعار" },
  { value: "draft", label: "حفظ كمسودة" },
  { type: "separator" },
  { value: "delete", label: "حذف المسودة", destructive: true },
];

const RESULTS = {
  publish: { word: "منشور", beam: "success" as const, tone: "text-success" },
  notify: { word: "منشور، وأُشعر الفريق", beam: "success" as const, tone: "text-success" },
  draft: { word: "حُفظت المسودة", beam: "warning" as const, tone: "text-warning" },
  delete: { word: "محذوف", beam: "destructive" as const, tone: "text-destructive" },
};
type Action = keyof typeof RESULTS;

export default function SplitButtonOverviewExample() {
  const [done, setDone] = useState<Action>();
  // Counts the actions run, so the light plays again for each one.
  const [round, setRound] = useState(0);
  const result = done ? RESULTS[done] : undefined;

  const run = (action: string) => {
    setDone(action as Action);
    setRound((value) => value + 1);
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>ملاحظات الإصدار</CardTitle>
        <CardDescription>عُدّلت قبل دقائق.</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          role="status"
          className="relative flex justify-between gap-3 rounded-(--ok-radius-control) bg-muted/50 px-3 py-2 text-sm"
        >
          {result ? <Beam key={round} once tone={result.beam} /> : null}
          <span className={done === "delete" ? "line-through" : undefined}>الإصدار 2.4</span>
          <span className={result ? `font-medium ${result.tone}` : "text-muted-foreground"}>
            {result?.word ?? "غير منشور"}
          </span>
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        {done === "delete" ? (
          <Button variant="ghost" onClick={() => setDone(undefined)}>
            استعادة
          </Button>
        ) : null}
        <SplitButton
          items={ITEMS}
          onAction={run}
          disabled={done === "delete"}
          onClick={() => run("publish")}
        >
          نشر
        </SplitButton>
      </CardFooter>
    </Card>
  );
}

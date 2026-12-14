"use client";

import { useState } from "react";

import { Button, type ButtonResultState } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

const STATES: ButtonResultState[] = ["idle", "loading", "success", "error"];
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStateControlledExample() {
  // The state lives outside the button, as it would in a store or a form library.
  const [state, setState] = useState<ButtonResultState>("idle");

  async function upload() {
    setState("loading");
    await wait(1500);
    setState("success");
    await wait(1500);
    setState("idle");
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>report-2026.pdf</CardTitle>
        <CardDescription>اختر حالة، أو اضغط «رفع» وراقب المنتقي يتبع.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-2">
        <ToggleGroup
          aria-label="حالة الزر"
          size="sm"
          variant="soft"
          spacing={0}
          deselectable={false}
          value={[state]}
          onValueChange={([value]) => value && setState(value as ButtonResultState)}
        >
          {STATES.map((value) => (
            <ToggleGroupItem key={value} value={value}>
              {value}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <code dir="ltr" className="text-xs text-muted-foreground">
          {`state="${state}"`}
        </code>
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          state={state}
          loadingText="جارٍ الرفع"
          successText="رُفع"
          errorText="فشل الرفع"
          onClick={upload}
        >
          رفع
        </Button>
      </CardFooter>
    </Card>
  );
}

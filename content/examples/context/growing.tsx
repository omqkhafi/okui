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

// Pass the new `used` as the conversation grows. The ring moves; with reduced motion it jumps.
export default function ContextGrowingExample() {
  const [used, setUsed] = useState(110_000);
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Filling up</CardTitle>
        <CardDescription>
          Press the button to add to the conversation and watch the ring change.
        </CardDescription>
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
          Add 20K tokens
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setUsed(110_000)}>
          Start over
        </Button>
      </CardFooter>
    </Card>
  );
}

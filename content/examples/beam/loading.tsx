"use client";

import { useEffect, useRef, useState } from "react";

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

// A line along the bottom while the numbers are on their way.
export default function BeamLoadingExample() {
  const [loading, setLoading] = useState(false);
  const [round, setRound] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const reload = () => {
    setLoading(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setLoading(false);
      setRound((value) => value + 1);
    }, 3000);
  };

  return (
    <Card className="w-full max-w-sm">
      <Beam shape="line" active={loading} />
      <CardHeader>
        <CardTitle>Visitors this week</CardTitle>
        <CardDescription role="status">{loading ? "Loading…" : "Up to date."}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold tabular-nums">{1280 + round * 36}</p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button variant="ghost" disabled={loading} focusableWhenDisabled onClick={reload}>
          Reload
        </Button>
      </CardFooter>
    </Card>
  );
}

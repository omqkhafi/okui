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

const ROW =
  "flex items-center justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none";
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulDestructiveExample() {
  const [state, setState] = useState<"there" | "removed" | "gone">("there");

  // The removed row stays tinted for two seconds, then leaves.
  useEffect(() => {
    if (state !== "removed") return;
    const timer = setTimeout(() => setState("gone"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Delete project</CardTitle>
        <CardDescription>Its files and history go with it.</CardDescription>
      </CardHeader>
      <CardContent>
        <div role="status" className="min-h-9">
          {state === "gone" ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">No projects left.</p>
          ) : (
            <p className={`${ROW} ${state === "removed" ? "bg-destructive/15" : "bg-muted/50"}`}>
              <span className={state === "removed" ? "line-through" : undefined}>Old website</span>
              {state === "removed" ? (
                <span className="font-medium text-destructive">Removed</span>
              ) : null}
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button
          variant="ghost"
          disabled={state !== "gone"}
          focusableWhenDisabled
          onClick={() => setState("there")}
        >
          Restore
        </Button>
        <Button
          variant="destructive"
          loadingText="Deleting"
          successText="Deleted"
          disabled={state === "gone"}
          focusableWhenDisabled
          onClick={async () => {
            await wait(1500);
            setState("removed");
          }}
        >
          Delete project
        </Button>
      </CardFooter>
    </Card>
  );
}

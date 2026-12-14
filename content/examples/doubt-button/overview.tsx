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
import { DoubtButton } from "@/components/okui/doubt-button";

// Three presses: the label, then two questions. The bar under them shows how far is left.
export default function DoubtButtonOverviewExample() {
  const [deleted, setDeleted] = useState(false);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Danger zone</CardTitle>
        <CardDescription>Deleting a project removes its files.</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          role="status"
          className={`flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none ${deleted ? "bg-destructive/15" : "bg-muted/50"}`}
        >
          <span className={deleted ? "line-through" : undefined}>Website redesign</span>
          <span className={deleted ? "font-medium text-destructive" : "text-muted-foreground"}>
            {deleted ? "Deleted" : "Active"}
          </span>
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        {deleted ? (
          <Button variant="ghost" onClick={() => setDeleted(false)}>
            Start over
          </Button>
        ) : null}
        <DoubtButton
          variant="destructive"
          disabled={deleted}
          successText="Deleted"
          onConfirm={() => setDeleted(true)}
        >
          Delete project
        </DoubtButton>
      </CardFooter>
    </Card>
  );
}

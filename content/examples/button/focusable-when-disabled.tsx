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
import { Input } from "@/components/okui/input";
import { Toaster, useToaster } from "@/components/okui/toast";

export default function ButtonFocusableWhenDisabledExample() {
  const [title, setTitle] = useState("");
  // The article goes live on another page, so a toast says so.
  const toaster = useToaster();

  return (
    <>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>New article</CardTitle>
          <CardDescription id="publish-hint">
            {title ? "Ready to publish." : "Add a title to publish."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            className="w-full"
            aria-label="Title"
            placeholder="Title"
            value={title}
            onValueChange={(value) => setTitle(value)}
          />
        </CardContent>
        <CardFooter className="justify-end">
          <Button
            disabled={!title}
            focusableWhenDisabled
            aria-describedby="publish-hint"
            onClick={() => toaster.success("Article published", { description: title })}
          >
            Publish
          </Button>
        </CardFooter>
      </Card>
      <Toaster toaster={toaster} aria-label="Publishing messages" />
    </>
  );
}

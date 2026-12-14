"use client";

import { useState } from "react";

import { Button, type ButtonResultState } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";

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
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        {state === "loading" ? "Sending the file." : "2.4 MB, ready to upload."}
      </CardContent>
      <CardFooter className="justify-end">
        <Button state={state} loadingText="Uploading" successText="Uploaded" onClick={upload}>
          Upload
        </Button>
      </CardFooter>
    </Card>
  );
}

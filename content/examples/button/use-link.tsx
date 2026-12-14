"use client";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Toaster, useToaster } from "@/components/okui/toast";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonUseLinkExample() {
  // The email arrives elsewhere, so a toast says it left.
  const toaster = useToaster();

  async function send() {
    await wait(1000);
    toaster.success("A new code is on its way.");
  }

  return (
    <>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Check your email</CardTitle>
          <CardDescription>We sent a code to sara@example.com.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Did not get the code?{" "}
            <Button variant="link" className="h-auto p-0" loadingText="Sending" onClick={send}>
              Send it again
            </Button>
          </p>
        </CardContent>
      </Card>
      <Toaster toaster={toaster} aria-label="Email messages" />
    </>
  );
}

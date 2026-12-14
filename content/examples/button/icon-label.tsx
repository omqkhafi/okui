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
import { Icon } from "@/components/okui/icon";
import { Toaster, useToaster } from "@/components/okui/toast";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { MailIcon } from "@/lib/okui/icons/mail";

const STEPS = ["Check the numbers.", "Add your notes.", "Choose who receives it."];

export default function ButtonIconLabelExample() {
  const [step, setStep] = useState(0);
  // A file and an email leave the page, so they answer with a toast. The step changes in place.
  const toaster = useToaster();

  return (
    <>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Monthly report</CardTitle>
          <CardDescription>
            Step <span className="tabular-nums">{step + 1}</span> of 3
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p role="status" className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2 text-sm">
            {STEPS[step]}
          </p>
        </CardContent>
        <CardFooter className="flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={() => toaster.success("report.pdf downloaded")}>
            <Icon icon={DownloadIcon} data-icon="inline-start" />
            Download report
          </Button>
          <Button variant="secondary" onClick={() => toaster.success("Sent to the team")}>
            <Icon icon={MailIcon} data-icon="inline-start" />
            Send email
          </Button>
          <Button onClick={() => setStep((value) => (value + 1) % STEPS.length)}>
            Continue
            <Icon icon={ChevronRightIcon} data-icon="inline-end" />
          </Button>
        </CardFooter>
      </Card>
      <Toaster toaster={toaster} aria-label="Report messages" />
    </>
  );
}

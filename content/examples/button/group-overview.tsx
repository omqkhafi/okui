"use client";

import { useEffect, useRef, useState } from "react";

import { Button, ButtonGroup, ButtonGroupSeparator } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Menu, MenuContent, MenuTrigger } from "@/components/okui/menu";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";

const REQUESTS = [
  { title: "New empty states", from: "From the design team" },
  { title: "Arabic date formats", from: "From the platform team" },
  { title: "Pricing page copy", from: "From marketing" },
];

const VERDICTS = {
  approve: { word: "Approved", row: "bg-success/15", tone: "text-success" },
  changes: { word: "Changes asked", row: "bg-warning/15", tone: "text-warning" },
  reject: { word: "Rejected", row: "bg-destructive/15", tone: "text-destructive" },
};
type Verdict = keyof typeof VERDICTS;

export default function ButtonGroupOverviewExample() {
  const [index, setIndex] = useState(0);
  const [verdicts, setVerdicts] = useState<Partial<Record<number, Verdict>>>({});
  const [fresh, setFresh] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const request = REQUESTS[index]!;
  const chosen = verdicts[index];
  const verdict = chosen ? VERDICTS[chosen] : undefined;

  const move = (step: number) => {
    setIndex((i) => i + step);
    setFresh(false);
  };
  const decide = (value: string) => {
    setVerdicts((all) => ({ ...all, [index]: value as Verdict }));
    setFresh(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFresh(false), 2000);
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Review request</CardTitle>
        <CardDescription>
          Request {index + 1} of {REQUESTS.length}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none ${fresh && verdict ? verdict.row : "bg-muted/50"}`}
        >
          <span>
            <span className="block font-medium">{request.title}</span>
            <span className="text-muted-foreground">{request.from}</span>
          </span>
          <span className={verdict ? `font-medium ${verdict.tone}` : "text-muted-foreground"}>
            {verdict?.word ?? "Waiting"}
          </span>
        </div>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <ButtonGroup aria-label="Requests">
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Previous request"
            disabled={index === 0}
            focusableWhenDisabled
            onClick={() => move(-1)}
          >
            <Icon icon={ChevronLeftIcon} />
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label="Next request"
            disabled={index === REQUESTS.length - 1}
            focusableWhenDisabled
            onClick={() => move(1)}
          >
            <Icon icon={ChevronRightIcon} />
          </Button>
        </ButtonGroup>
        <ButtonGroup aria-label="Review">
          <Button size="sm" onClick={() => decide("approve")}>
            Approve
          </Button>
          <ButtonGroupSeparator />
          <Menu
            items={[
              { value: "changes", label: "Request changes" },
              { value: "reject", label: "Reject", destructive: true },
            ]}
            onAction={decide}
          >
            <MenuTrigger render={<Button size="icon-sm" aria-label="More review options" />}>
              <Icon icon={ChevronDownIcon} />
            </MenuTrigger>
            <MenuContent align="end" />
          </Menu>
        </ButtonGroup>
      </CardFooter>
    </Card>
  );
}

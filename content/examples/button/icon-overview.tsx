"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";
import { Toaster, useToaster } from "@/components/okui/toast";
import { LinkIcon } from "@/lib/okui/icons/link";
import { MailIcon } from "@/lib/okui/icons/mail";

type Row = { id: number; text: string; added: boolean };
const ROW =
  "flex items-center justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none";

export default function ButtonIconOverviewExample() {
  const [scroll] = useState(createScrollAreaController);
  const [rows, setRows] = useState<Row[]>([{ id: 0, text: "huda@company.com", added: false }]);
  const [email, setEmail] = useState("omar@company.com");
  // A copy shows nothing on the page, so a toast says it happened.
  const toaster = useToaster();
  // A tinted row takes its own color back after two seconds.
  useEffect(() => {
    if (!rows.some((row) => row.added)) return;
    const timer = setTimeout(
      () => setRows((list) => list.map((row) => ({ ...row, added: false }))),
      2000,
    );
    return () => clearTimeout(timer);
  }, [rows]);

  function invite() {
    setRows((list) => [{ id: list.length, text: email, added: true }, ...list]);
    setEmail("");
    scroll.scrollToStart({ behavior: "smooth" });
  }

  return (
    <>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Invite your team</CardTitle>
          <CardDescription>They get a link to join this workspace.</CardDescription>
          <CardAction>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Copy invite link"
              onClick={() => {
                navigator.clipboard?.writeText("https://example.com/invite").then(
                  () => toaster.success("Invite link copied"),
                  () => undefined,
                );
              }}
            >
              <Icon icon={LinkIcon} />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Input
            className="w-full"
            type="email"
            aria-label="Email address"
            placeholder="name@company.com"
            value={email}
            onValueChange={(value) => setEmail(value)}
          />
          <ScrollArea label="Invited" controller={scroll} className="h-28">
            <ul aria-live="polite" className="flex flex-col gap-2">
              {rows.map((row) => (
                <li
                  key={row.id}
                  className={`${ROW} ${row.added ? "bg-success/15" : "bg-muted/50"}`}
                >
                  <span>{row.text}</span>
                  {row.added ? <span className="font-medium text-success">Added</span> : null}
                </li>
              ))}
            </ul>
          </ScrollArea>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button
            variant="ghost"
            disabled={!email}
            focusableWhenDisabled
            onClick={() => setEmail("")}
          >
            Clear
          </Button>
          <Button disabled={!email} focusableWhenDisabled onClick={invite}>
            <Icon icon={MailIcon} data-icon="inline-start" />
            Send invite
          </Button>
        </CardFooter>
      </Card>
      <Toaster toaster={toaster} aria-label="Invite messages" />
    </>
  );
}

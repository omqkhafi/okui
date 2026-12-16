"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Calendar } from "@/components/okui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

const TODAY = "2026-11-02";
const ALLOWANCE = 5;

const short = (date: string) =>
  new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

// A leave request: any number of separate days, each toggled on its own, a counter against the
// allowance, and a note for the manager.
export default function CalendarContextTimeOffExample() {
  const outcome = useOutcome(); // @outcome
  const [days, setDays] = useState<string[]>(["2026-11-12", "2026-11-13"]);
  const [sent, setSent] = useState(false);
  const over = days.length > ALLOWANCE;
  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSent(true);
        }}
      >
        <CardHeader>
          <CardTitle as="h3">Request time off</CardTitle>
          <CardDescription>Choose every day you will be away.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-5 py-(--ok-card-spacing)">
          <Calendar
            mode="multiple"
            today={TODAY}
            min={TODAY}
            unavailable={{ weekday: [5, 6] }}
            defaultMonth="2026-11"
            value={days}
            onValueChange={(next) => {
              setDays(Array.isArray(next) ? (next as string[]) : []);
              setSent(false);
            }}
          />
          <div className="flex w-full flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {days.length} of {ALLOWANCE} days used
              </span>
              {over ? <Badge variant="destructive">Over the allowance</Badge> : null}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {days.map((day) => (
                <Badge key={day} variant="secondary">
                  {short(day)}
                </Badge>
              ))}
            </div>
          </div>
          <Field name="note" className="w-full">
            <FieldLabel optional>Note for your manager</FieldLabel>
            <Textarea
              onValueChange={outcome} // @outcome
              fullWidth
              maxLength={200}
            />
            <FieldDescription>Who covers for you, or where to reach you.</FieldDescription>
          </Field>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit" disabled={days.length === 0 || over}>
            Send request
          </Button>
          {sent ? <p className="text-sm text-muted-foreground">Request sent</p> : null}
        </CardFooter>
      </form>
    </Card>
  );
}

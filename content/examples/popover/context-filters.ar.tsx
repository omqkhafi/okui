"use client";

import { FilterHorizontalIcon } from "@hugeicons/core-free-icons";
import * as React from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldLabel } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

const statuses = ["مفتوحة", "قيد التنفيذ", "منجزة"];

// A table toolbar. The filters live in a popover and apply together on one press; Reset clears them
// and keeps the panel open. The trigger shows how many are on.
export default function PopoverContextFiltersExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(false);
  const [applied, setApplied] = React.useState<string[]>([]);
  return (
    <div className="flex w-full max-w-md items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        {applied.length ? applied.join(" · ") : "كل المهام"}
      </p>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline" />}>
          <Icon icon={FilterHorizontalIcon} data-icon="inline-start" />
          المرشحات
          {applied.length ? <Badge variant="secondary">{applied.length}</Badge> : null}
        </PopoverTrigger>
        <PopoverContent align="end">
          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const next = new FormData(event.currentTarget).getAll("status").map(String);
              setApplied(next);
              outcome(next); // @outcome
              setOpen(false);
            }}
          >
            <PopoverHeader>
              <PopoverTitle>تصفية المهام</PopoverTitle>
              <PopoverDescription>اعرض المهام بهذه الحالات فقط.</PopoverDescription>
            </PopoverHeader>
            {statuses.map((status) => (
              <Field key={status} orientation="horizontal">
                <Checkbox name="status" value={status} defaultChecked={applied.includes(status)} />
                <FieldLabel>{status}</FieldLabel>
              </Field>
            ))}
            <PopoverFooter>
              <Button type="reset" variant="ghost" size="sm" onClick={() => setApplied([])}>
                إعادة ضبط
              </Button>
              <Button type="submit" size="sm">
                تطبيق
              </Button>
            </PopoverFooter>
          </form>
        </PopoverContent>
      </Popover>
    </div>
  );
}

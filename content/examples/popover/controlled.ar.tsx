"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// `open` with `onOpenChange` controls it. Every change has a reason, and `details.cancel()` stops it.
export default function PopoverControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Popover
        open={open}
        onOpenChange={(next, details) => {
          setOpen(next);
          outcome(details.reason); // @outcome
        }}
      >
        <PopoverTrigger render={<Button variant="secondary" />}>تعيين الحالة</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>تعيين حالة</PopoverTitle>
            <PopoverDescription>يراها فريقك بجانب اسمك.</PopoverDescription>
          </PopoverHeader>
          <Field>
            <FieldLabel>الحالة</FieldLabel>
            <Input fullWidth defaultValue="في اجتماع" />
          </Field>
          <PopoverFooter>
            <PopoverClose render={<Button size="sm" />}>حفظ</PopoverClose>
          </PopoverFooter>
        </PopoverContent>
      </Popover>
      <Button variant="ghost" aria-pressed={open} onClick={() => setOpen((on) => !on)}>
        {open ? "أغلقه" : "افتحه"}
      </Button>
    </div>
  );
}

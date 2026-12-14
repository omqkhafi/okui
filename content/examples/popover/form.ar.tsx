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

// A form that saves and then closes the popover: `open` is yours, so `setOpen(false)` is the close.
// Focus starts on the first field and returns to the trigger when the popover closes.
export default function PopoverFormExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="secondary" />}>تعديل الملف الشخصي</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>تعديل الملف الشخصي</PopoverTitle>
          <PopoverDescription>يظهر اسمك على منشوراتك.</PopoverDescription>
        </PopoverHeader>
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            outcome(new FormData(event.currentTarget).get("name")); // @outcome
            setOpen(false);
          }}
        >
          <Field name="name">
            <FieldLabel>الاسم</FieldLabel>
            <Input fullWidth required defaultValue="هلال الحربي" />
          </Field>
          <PopoverFooter>
            <PopoverClose render={<Button variant="secondary" size="sm" />}>إلغاء</PopoverClose>
            <Button type="submit" size="sm">
              حفظ
            </Button>
          </PopoverFooter>
        </form>
      </PopoverContent>
    </Popover>
  );
}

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
      <PopoverTrigger render={<Button variant="secondary" />}>Edit profile</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Edit profile</PopoverTitle>
          <PopoverDescription>Your name shows on your posts.</PopoverDescription>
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
            <FieldLabel>Name</FieldLabel>
            <Input fullWidth required defaultValue="Hollis Grant" />
          </Field>
          <PopoverFooter>
            <PopoverClose render={<Button variant="secondary" size="sm" />}>Cancel</PopoverClose>
            <Button type="submit" size="sm">
              Save
            </Button>
          </PopoverFooter>
        </form>
      </PopoverContent>
    </Popover>
  );
}

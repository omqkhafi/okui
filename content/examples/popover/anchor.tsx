"use client";

import { FilterHorizontalIcon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldLabel } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// PopoverAnchor is what the panel lines up with, in place of the trigger: here the whole search row,
// not the small button at its end.
export default function PopoverAnchorExample() {
  return (
    <Popover>
      <PopoverAnchor className="flex w-full max-w-sm items-center gap-2">
        <Input fullWidth type="search" aria-label="Search files" placeholder="Search files…" />
        <PopoverTrigger
          render={<Button variant="outline" size="icon" aria-label="Search filters" />}
        >
          <Icon icon={FilterHorizontalIcon} />
        </PopoverTrigger>
      </PopoverAnchor>
      <PopoverContent align="start" className="w-(--anchor-width)">
        <PopoverHeader>
          <PopoverTitle>Filters</PopoverTitle>
          <PopoverDescription>Show only these kinds of files.</PopoverDescription>
        </PopoverHeader>
        <Field orientation="horizontal">
          <Checkbox defaultChecked />
          <FieldLabel>Documents</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox />
          <FieldLabel>Images</FieldLabel>
        </Field>
        <PopoverFooter>
          <PopoverClose render={<Button size="sm" />}>Apply</PopoverClose>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}

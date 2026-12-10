"use client";

import { InlineEdit } from "@/components/okui/inline-edit";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InlineEditBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <InlineEdit
      label="Project name"
      defaultValue="Atlas web app"
      onValueChange={outcome} // @outcome
    />
  );
}

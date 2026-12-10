"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/okui/field";
import { FileDropzone } from "@/components/okui/file-dropzone";

// With a `name` the files go with the form, through a native file input, so a plain POST with
// `multipart/form-data` works too. `required` stops the form until there is a file.
export default function FileDropzoneFormExample() {
  const [sent, setSent] = useState<string[] | null>(null);
  return (
    <form
      className="flex w-lg max-w-full flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const files = new FormData(event.currentTarget).getAll("proof") as File[];
        setSent(files.map((file) => file.name));
      }}
    >
      <Field>
        <FieldLabel>Proof of address</FieldLabel>
        <FileDropzone name="proof" required accept={["image/*", ".pdf"]} maxFiles={2} />
        <FieldDescription>A bill or a bank statement from the last 3 months.</FieldDescription>
        <FieldError match="valueMissing">Add a scan to continue.</FieldError>
      </Field>
      <Button type="submit">Send</Button>
      {sent ? <p className="text-sm text-muted-foreground">Sent: {sent.join(", ")}</p> : null}
    </form>
  );
}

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
        <FieldLabel>إثبات العنوان</FieldLabel>
        <FileDropzone name="proof" required accept={["image/*", ".pdf"]} maxFiles={2} />
        <FieldDescription>فاتورة أو كشف حساب من آخر 3 أشهر.</FieldDescription>
        <FieldError match="valueMissing">أضف نسخة ممسوحة للمتابعة.</FieldError>
      </Field>
      <Button type="submit">إرسال</Button>
      {sent ? <p className="text-sm text-muted-foreground">المُرسَل: {sent.join(", ")}</p> : null}
    </form>
  );
}

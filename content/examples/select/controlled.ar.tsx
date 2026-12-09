"use client";

import { useState } from "react";

import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";

export default function SelectControlledExample() {
  const [value, setValue] = useState<string | null>("editor");
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <Field>
        <FieldLabel>الدور</FieldLabel>
        <Select value={value} onValueChange={setValue} open={open} onOpenChange={setOpen}>
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="viewer">مشاهد</SelectItem>
            <SelectItem value="editor">محرر</SelectItem>
            <SelectItem value="admin">مدير</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <div className="flex gap-2">
        <button
          type="button"
          className="rounded-md border border-border px-3 py-1.5 text-sm"
          onClick={() => setValue("admin")}
        >
          اجعله مديرًا
        </button>
        <button
          type="button"
          className="rounded-md border border-border px-3 py-1.5 text-sm"
          onClick={() => setOpen(true)}
        >
          افتح القائمة
        </button>
      </div>
      <output dir="ltr" className="text-sm text-muted-foreground">
        {String(value)} · {open ? "open" : "closed"}
      </output>
    </div>
  );
}

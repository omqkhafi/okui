"use client";

import { useEffect, useRef, useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Field, FieldLabel } from "@/components/okui/field";
import { InputGroup, InputGroupInput } from "@/components/okui/input";

const FILES = ["ملاحظات الإصدار.md", "فاتورة 1042.pdf", "صورة الغلاف.png"];

// The line runs along the field while the search is out.
export default function BeamSearchArExample() {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (value: string) => {
    setQuery(value);
    setSearching(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSearching(false), 1800);
  };
  const found = FILES.filter((file) => file.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>الملفات</CardTitle>
        <CardDescription role="status">
          {searching ? "جارٍ البحث…" : `النتائج: ${found.length}`}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Field>
          <FieldLabel>البحث</FieldLabel>
          <InputGroup variant="soft" fullWidth>
            <InputGroupInput value={query} onChange={(event) => search(event.target.value)} />
            <Beam shape="line" active={searching} />
          </InputGroup>
        </Field>
        <ul className="flex flex-col gap-1 text-sm">
          {found.map((file) => (
            <li key={file} className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2">
              {file}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

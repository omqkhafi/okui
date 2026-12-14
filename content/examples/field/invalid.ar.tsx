"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

type Invalid = boolean | undefined;

// `invalid` is what your code knows. `true` shows the error now, `false` hides it, and
// `undefined` gives the field back to the browser's own validation.
export default function FieldInvalidExample() {
  const outcome = useOutcome(); // @outcome
  const [invalid, setInvalid] = useState<Invalid>(undefined);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field name="username" invalid={invalid}>
        <FieldLabel>اسم المستخدم</FieldLabel>
        <Input
          onValueChange={outcome} // @outcome
          fullWidth
          defaultValue="ada"
          autoComplete="username"
        />
        <FieldDescription>استخدم الأزرار لضبط invalid من الشيفرة.</FieldDescription>
        <FieldError>اسم المستخدم هذا مستخدم من قبل</FieldError>
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => setInvalid(true)}>
          إظهار الخطأ
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setInvalid(false)}>
          إخفاء الخطأ
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setInvalid(undefined)}>
          التحقق الأصلي
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        قيمة invalid هي <bdi>{String(invalid)}</bdi>
      </p>
    </div>
  );
}

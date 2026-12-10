"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";

// You own the choice with value and onValueChange. A press and your own code change the same value.
export default function RadioGroupControlledExample() {
  const [theme, setTheme] = useState("system");

  return (
    <div className="flex flex-col items-start gap-3">
      <Field name="theme">
        <FieldLabel>المظهر</FieldLabel>
        <RadioGroup value={theme} onValueChange={(next) => setTheme(String(next))}>
          <Label>
            <RadioGroupItem value="light" />
            فاتح
          </Label>
          <Label>
            <RadioGroupItem value="dark" />
            داكن
          </Label>
          <Label>
            <RadioGroupItem value="system" />
            مثل النظام
          </Label>
        </RadioGroup>
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" onClick={() => setTheme("system")}>
          إعادة الضبط
        </Button>
        <p className="text-sm text-muted-foreground">المختار: {theme}</p>
      </div>
    </div>
  );
}

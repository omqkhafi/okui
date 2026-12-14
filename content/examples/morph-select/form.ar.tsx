"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { MorphSelect } from "@/components/okui/morph-select";

const plans = [
  { value: "free", label: "مجانية", meta: "٠ ر.س" },
  { value: "pro", label: "احترافية", meta: "٤٥ ر.س" },
  { value: "team", label: "فريق", meta: "١١٠ ر.س" },
];

// `name` submits the value with the form, `required` blocks the submit until one is chosen, and a
// form reset goes back to `defaultValue`.
export default function MorphSelectFormExample() {
  const [sent, setSent] = useState("");
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(
          [...new FormData(event.currentTarget)]
            .map(([name, value]) => `${name}=${value}`)
            .join("&"),
        );
      }}
      onReset={() => setSent("")}
    >
      <MorphSelect label="الباقة" name="plan" required items={plans} placeholder="اختر باقة" />
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm">
          اشتراك
        </Button>
        <Button type="reset" size="sm" variant="secondary">
          إعادة ضبط
        </Button>
        <span className="text-sm text-muted-foreground">{sent}</span>
      </div>
    </form>
  );
}

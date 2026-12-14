"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { MorphSelect } from "@/components/okui/morph-select";

const plans = [
  { value: "free", label: "Free", meta: "$0" },
  { value: "pro", label: "Pro", meta: "$12" },
  { value: "team", label: "Team", meta: "$30" },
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
      <MorphSelect label="Plan" name="plan" required items={plans} placeholder="Choose a plan" />
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm">
          Subscribe
        </Button>
        <Button type="reset" size="sm" variant="secondary">
          Reset
        </Button>
        <span className="text-sm text-muted-foreground">{sent}</span>
      </div>
    </form>
  );
}

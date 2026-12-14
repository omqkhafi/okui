"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputFormExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState<string>();
  return (
    <form
      className="flex w-full max-w-xs flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("email")));
      }}
      onReset={() => setSent(undefined)}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="input-form-email" required>
          البريد الإلكتروني
        </Label>
        <Input
          onValueChange={outcome} // @outcome
          fullWidth
          id="input-form-email"
          name="email"
          type="email"
          required
        />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit">إرسال</Button>
        <Button type="reset" variant="secondary">
          إعادة تعيين
        </Button>
      </div>
      {sent ? <p className="text-sm text-muted-foreground">أُرسل {sent}</p> : null}
    </form>
  );
}

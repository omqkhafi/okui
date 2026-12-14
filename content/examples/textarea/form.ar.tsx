"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Label } from "@/components/okui/label";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TextareaFormExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState<string>();
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("message")));
      }}
      onReset={() => setSent(undefined)}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="textarea-form-message" required>
          الرسالة
        </Label>
        <Textarea
          onValueChange={outcome} // @outcome
          fullWidth
          id="textarea-form-message"
          name="message"
          required
        />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit">إرسال</Button>
        <Button type="reset" variant="secondary">
          إعادة تعيين
        </Button>
      </div>
      {sent ? <p className="text-sm text-muted-foreground">أُرسل: {sent}</p> : null}
    </form>
  );
}

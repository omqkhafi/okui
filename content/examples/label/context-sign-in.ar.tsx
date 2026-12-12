"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The password label shares a row with a link. The label stays the name of the control, and the
// link is its own control, so it is not placed inside the label.
export default function LabelContextSignInExample() {
  const outcome = useOutcome(); // @outcome
  const [email, setEmail] = useState<string>();

  return (
    <form
      className="flex w-full max-w-xs flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setEmail(String(new FormData(event.currentTarget).get("email")));
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="label-sign-in-email" required>
          البريد الإلكتروني
        </Label>
        <Input
          onValueChange={(value) => outcome(value, "email")} // @outcome
          fullWidth
          id="label-sign-in-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="name@example.com"
        />
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="label-sign-in-password" required>
            كلمة المرور
          </Label>
          <Button variant="link" size="xs" render={<a href="#forgot" />}>
            نسيت كلمة المرور؟
          </Button>
        </div>
        <Input
          onValueChange={(value) => outcome(value, "password")} // @outcome
          fullWidth
          id="label-sign-in-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </div>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "remember")} // @outcome
          name="remember"
        />
        أبقني مسجّلًا في هذا الجهاز
      </Label>
      <Button type="submit">تسجيل الدخول</Button>
      {email ? (
        <p className="text-sm text-muted-foreground">
          تم تسجيل الدخول باسم <bdi>{email}</bdi>
        </p>
      ) : null}
    </form>
  );
}

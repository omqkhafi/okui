"use client";

import { Button } from "@/components/okui/button";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulFormExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <form
      className="flex w-full max-w-xs flex-col gap-3"
      onSubmit={(event) => event.preventDefault()}
    >
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        type="email"
        aria-label="البريد الإلكتروني"
        placeholder="name@example.com"
      />
      <Button
        fullWidth
        type="submit"
        loadingText="جارٍ تسجيل الدخول"
        successText="تم تسجيل الدخول"
        onClick={() => wait(1500)}
      >
        تسجيل الدخول
      </Button>
    </form>
  );
}

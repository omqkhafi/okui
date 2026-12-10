"use client";

import { Button } from "@/components/okui/button";
import { Input } from "@/components/okui/input";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulFormExample() {
  return (
    <form
      className="flex w-full max-w-xs flex-col gap-3"
      onSubmit={(event) => event.preventDefault()}
    >
      <Input fullWidth type="email" aria-label="البريد الإلكتروني" placeholder="name@example.com" />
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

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
      <Input fullWidth type="email" aria-label="Email" placeholder="name@example.com" />
      <Button
        fullWidth
        type="submit"
        loadingText="Signing in"
        successText="Signed in"
        onClick={() => wait(1500)}
      >
        Sign in
      </Button>
    </form>
  );
}

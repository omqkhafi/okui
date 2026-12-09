"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

type State = { email: string; errors?: { email?: string }; subscribed?: boolean };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Stands in for a server action: it waits, then answers with errors or with success.
async function subscribe(_previous: State, formData: FormData): Promise<State> {
  const email = String(formData.get("email"));
  await wait(1000);
  if (email.endsWith("@example.com")) {
    return { email, errors: { email: "This address is already subscribed" } };
  }
  return { email, subscribed: true };
}

export default function FieldServerActionExample() {
  const [state, action, pending] = useActionState(subscribe, { email: "" });
  // The answer belongs to the value the server saw. Once the value is different, it is stale.
  // The form is reset when the action ends, so the input starts again from `state.email`.
  const [value, setValue] = useState("");
  const current = value === state.email;
  const message = current ? state.errors?.email : undefined;

  return (
    <form className="flex w-full max-w-sm flex-col gap-4" action={action}>
      <Field name="email" invalid={message ? true : undefined}>
        <FieldLabel>Email</FieldLabel>
        <Input
          fullWidth
          type="email"
          required
          defaultValue={state.email}
          onValueChange={setValue}
        />
        <FieldDescription>Try an address that ends in @example.com.</FieldDescription>
        <FieldError match="valueMissing" />
        <FieldError match="typeMismatch" />
        {message ? <FieldError match>{message}</FieldError> : null}
      </Field>
      <Button type="submit" disabled={pending}>
        Subscribe
      </Button>
      {state.subscribed && current ? (
        <p className="text-sm text-muted-foreground">You are subscribed</p>
      ) : null}
    </form>
  );
}

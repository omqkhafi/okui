"use client";

import { useMemo } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldError, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { MessagesProvider, useLocale } from "@/hooks/okui/use-messages";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A team's own words for two problems, in both languages. Memoized: a new object each render
// would make every message change identity.
const OWN = {
  en: {
    fieldErrors: {
      valueMissing: { text: "Tell us your email" },
      typeMismatch: { email: "That does not look like an email" },
    },
  },
  ar: {
    fieldErrors: {
      valueMissing: { text: "أخبرنا ببريدك الإلكتروني" },
      typeMismatch: { email: "لا يبدو هذا بريدًا إلكترونيًا" },
    },
  },
};

export default function FieldMessagesExample() {
  const outcome = useOutcome(); // @outcome
  const lang = useLocale();
  const messages = useMemo(() => OWN, []);
  return (
    <MessagesProvider lang={lang} messages={messages}>
      <form
        className="flex w-full max-w-sm flex-col gap-4"
        onSubmit={(event) => event.preventDefault()}
      >
        <Field name="email">
          <FieldLabel>البريد الإلكتروني</FieldLabel>
          <Input
            onValueChange={outcome} // @outcome
            fullWidth
            type="email"
            required
            autoComplete="email"
          />
          <FieldError />
        </Field>
        <Button type="submit">إرسال</Button>
      </form>
    </MessagesProvider>
  );
}

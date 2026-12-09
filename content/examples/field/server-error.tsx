"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";

// A slow check on a server: "omar" is the one name that is taken.
const taken = (name: string) =>
  new Promise<boolean>((resolve) => setTimeout(() => resolve(name.trim() === "omar"), 1200));

export default function FieldServerErrorExample() {
  const [error, setError] = useState<string>();
  const [checking, setChecking] = useState(false);
  const [saved, setSaved] = useState<string>();
  // Counts every edit and every submit, so an answer that arrives late can tell it is stale.
  const latest = useRef(0);

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const name = String(new FormData(event.currentTarget).get("handle"));
        const turn = (latest.current += 1);
        setSaved(undefined);
        setChecking(true);
        const isTaken = await taken(name);
        if (turn !== latest.current) return;
        setChecking(false);
        setError(isTaken ? "That name is taken" : undefined);
        if (!isTaken) setSaved(name);
      }}
    >
      <Field name="handle" invalid={error ? true : undefined}>
        <FieldLabel>Handle</FieldLabel>
        <Input
          fullWidth
          required
          onValueChange={() => {
            latest.current += 1;
            setChecking(false);
            setError(undefined);
            setSaved(undefined);
          }}
        />
        <FieldDescription>Try &quot;omar&quot; to see the server say no.</FieldDescription>
        <FieldError match="valueMissing" />
        {error ? <FieldError match>{error}</FieldError> : null}
      </Field>
      <Button type="submit">Check name</Button>
      {checking ? <p className="text-sm text-muted-foreground">Checking</p> : null}
      {saved ? (
        <p className="text-sm text-muted-foreground">
          <bdi>{saved}</bdi> is yours
        </p>
      ) : null}
    </form>
  );
}

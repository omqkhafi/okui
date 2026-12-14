// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
  FieldValidIndicator,
} from "@/components/okui/field";
import { Input, InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";
import { MessagesProvider } from "@/hooks/okui/use-messages";

type Probe = { submitted: string[]; language?: (lang: string) => void };

declare global {
  interface Window {
    __field?: Probe;
  }
}

const probe: Probe | undefined =
  typeof window === "undefined" ? undefined : (window.__field ??= { submitted: [] });

const record = (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  probe?.submitted.push(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
};

// A slow check on the server, which says the name is taken. It takes `ms` to answer.
const taken = (name: string, ms: number) =>
  new Promise<boolean>((resolve) => setTimeout(() => resolve(name === "taken"), ms));

// A page of fields for the browser specs. It is a fixture, not a demo.
export function Fixtures() {
  const [width, setWidth] = useState(640);
  const [disabled, setDisabled] = useState(false);
  const [errors, setErrors] = useState<{ message?: string }[]>([]);
  const [server, setServer] = useState<string>();
  const [delay, setDelay] = useState(600);
  const latest = useRef(0);
  // The language of the page, which a spec changes the way a host would.
  const [lang, setLang] = useState("en");
  useEffect(() => {
    if (probe) probe.language = setLang;
  }, []);

  return (
    <MessagesProvider lang={lang}>
      <main className="mx-auto flex max-w-3xl flex-col gap-10 p-6">
        <h1 className="text-2xl font-semibold">Field fixtures</h1>

        <section aria-label="Login" className="flex flex-col gap-3">
          <form id="fx-login" className="flex flex-col gap-4" onSubmit={record}>
            <FieldGroup>
              <Field name="email">
                <FieldLabel>Email</FieldLabel>
                <Input fullWidth type="email" required autoComplete="email" />
                <FieldDescription>We only use it to sign you in.</FieldDescription>
                <FieldError />
              </Field>
              <Field name="password">
                <FieldLabel>Password</FieldLabel>
                <Input
                  fullWidth
                  type="password"
                  required
                  minLength={8}
                  autoComplete="current-password"
                />
                <FieldError />
              </Field>
            </FieldGroup>
            <Button type="submit" data-testid="login-submit">
              Sign in
            </Button>
          </form>
        </section>

        <section aria-label="Constraints" className="flex flex-col gap-3">
          <form id="fx-constraints" className="flex flex-col gap-4" onSubmit={record}>
            <FieldGroup>
              <Field name="name">
                <FieldLabel>Name</FieldLabel>
                <Input fullWidth required />
                <FieldError match="valueMissing" />
              </Field>
              <Field name="bio">
                <FieldLabel>Bio</FieldLabel>
                <Textarea fullWidth required minLength={10} />
                <FieldError />
              </Field>
              <Field name="website">
                <FieldLabel>Website</FieldLabel>
                <Input fullWidth type="url" />
                <FieldError />
              </Field>
              <Field name="code">
                <FieldLabel>Code</FieldLabel>
                <Input fullWidth pattern="[A-Z]{3}" />
                <FieldError />
              </Field>
              <Field name="plate">
                <FieldLabel>Plate</FieldLabel>
                <Input fullWidth pattern="[A-Z]{3}" title="three capital letters" />
                <FieldError />
              </Field>
              <Field name="age">
                <FieldLabel>Age</FieldLabel>
                <Input fullWidth type="number" min={18} max={65} />
                <FieldError />
              </Field>
              <Field name="steps">
                <FieldLabel>Steps</FieldLabel>
                <Input fullWidth type="number" min={0} max={100} step={5} />
                <FieldError />
              </Field>
              <Field name="when">
                <FieldLabel>Date</FieldLabel>
                <Input fullWidth type="date" min="2025-03-01" />
                <FieldError />
              </Field>
              <Field name="answer">
                <FieldLabel>Answer</FieldLabel>
                <Input fullWidth type="number" />
                <FieldError />
              </Field>
            </FieldGroup>
            <Button type="submit" data-testid="constraints-submit">
              Save
            </Button>
          </form>
        </section>

        <section aria-label="Overrides" className="flex flex-col gap-3">
          <form id="fx-overrides" className="flex flex-col gap-4" onSubmit={record}>
            <FieldGroup>
              <Field name="own">
                <FieldLabel>Own text</FieldLabel>
                <Input fullWidth required />
                <FieldError>We need this one.</FieldError>
              </Field>
              <Field name="listed" invalid={errors.length ? true : undefined}>
                <FieldLabel>From a library</FieldLabel>
                <Input fullWidth />
                <FieldError errors={errors} />
              </Field>
            </FieldGroup>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setErrors([{ message: "Too short" }])}
              >
                One issue
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  setErrors([
                    { message: "Too short" },
                    { message: "No digits" },
                    { message: "Too short" },
                  ])
                }
              >
                Three issues
              </Button>
              <Button type="button" variant="secondary" onClick={() => setErrors([])}>
                Clear issues
              </Button>
            </div>
          </form>
        </section>

        <section aria-label="Server" className="flex flex-col gap-3">
          <form
            id="fx-server"
            className="flex flex-col gap-4"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const name = String(new FormData(form).get("handle"));
              // A late answer must not overwrite what the person did meanwhile.
              const turn = (latest.current += 1);
              const isTaken = await taken(name, delay);
              if (turn !== latest.current) return;
              setServer(isTaken ? "That name is taken" : undefined);
              probe?.submitted.push(`server:${name}:${isTaken}`);
            }}
          >
            <Field name="handle" invalid={server ? true : undefined}>
              <FieldLabel>Handle</FieldLabel>
              <Input
                fullWidth
                required
                onValueChange={() => {
                  latest.current += 1;
                  setServer(undefined);
                }}
              />
              <FieldError match="valueMissing" />
              {server ? <FieldError match>{server}</FieldError> : null}
            </Field>
            <div className="flex gap-3">
              <Button type="submit">Check</Button>
              <Button type="button" variant="secondary" onClick={() => setDelay(2000)}>
                Slow server
              </Button>
            </div>
          </form>
        </section>

        <section aria-label="Fieldset" className="flex flex-col gap-3">
          <form id="fx-set" className="flex flex-col gap-4" onSubmit={record}>
            <FieldSet disabled={disabled}>
              <FieldLegend>Address</FieldLegend>
              <FieldDescription>Where we send the order.</FieldDescription>
              <FieldGroup>
                <Field name="street">
                  <FieldLabel>Street</FieldLabel>
                  <Input fullWidth required defaultValue="Main" />
                </Field>
                <Field name="city">
                  <FieldLabel>City</FieldLabel>
                  <Input fullWidth defaultValue="Riyadh" />
                </Field>
              </FieldGroup>
            </FieldSet>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDisabled((value) => !value)}
            >
              Toggle fieldset
            </Button>
            <Button type="submit">Send</Button>
          </form>
        </section>

        <section aria-label="Orientation" className="flex flex-col gap-3">
          <Button
            variant="secondary"
            onClick={() => setWidth((value) => (value === 640 ? 320 : 640))}
          >
            Resize form
          </Button>
          <div style={{ width }} data-testid="frame">
            <FieldGroup>
              {(["vertical", "horizontal", "responsive"] as const).map((orientation) => (
                <Field key={orientation} orientation={orientation} data-testid={`o-${orientation}`}>
                  <Input
                    fullWidth
                    aria-label={`Control ${orientation}`}
                    data-testid={`c-${orientation}`}
                  />
                  <FieldContent>
                    <FieldLabel>Label {orientation}</FieldLabel>
                    <FieldDescription>About {orientation}</FieldDescription>
                  </FieldContent>
                </Field>
              ))}
              <FieldSeparator data-testid="sep" />
              <FieldSeparator data-testid="sep-text">or</FieldSeparator>
              <Field>
                <FieldTitle data-testid="title">A title</FieldTitle>
                <FieldDescription>Beside a control, not its label.</FieldDescription>
              </Field>
            </FieldGroup>
          </div>
        </section>

        <section aria-label="Markers" className="flex flex-col gap-3">
          <FieldGroup>
            <Field name="req">
              <FieldLabel data-testid="req-label">Required one</FieldLabel>
              <Input fullWidth required data-testid="req-input" />
            </Field>
            <Field name="opt">
              <FieldLabel optional data-testid="opt-label">
                Optional one
              </FieldLabel>
              <Input fullWidth />
            </Field>
            <Field name="plain">
              <FieldLabel data-testid="plain-label">Plain one</FieldLabel>
              <Input fullWidth />
            </Field>
            <Field name="off" disabled>
              <FieldLabel>Disabled one</FieldLabel>
              <Input fullWidth />
              <FieldDescription>Not available</FieldDescription>
            </Field>
          </FieldGroup>
        </section>

        <section aria-label="Valid indicator" className="flex flex-col gap-3">
          <form id="fx-valid" className="flex flex-col gap-4" onSubmit={record}>
            <Field name="mail">
              <FieldLabel>Valid mail</FieldLabel>
              <InputGroup fullWidth data-testid="valid-group">
                <InputGroupInput type="email" required />
                <InputGroupAddon align="inline-end">
                  <FieldValidIndicator />
                </InputGroupAddon>
              </InputGroup>
              <FieldError />
            </Field>
            <Button type="submit" data-testid="valid-submit">
              Check
            </Button>
          </form>
        </section>
      </main>
    </MessagesProvider>
  );
}

// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { EmailInput } from "@/components/okui/email-input";
import {
  Input,
  InputClear,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import {
  PasswordField,
  PasswordFieldInput,
  PasswordFieldRules,
  PasswordFieldStrength,
  PasswordFieldToggle,
} from "@/components/okui/password-field";
import { SearchInput } from "@/components/okui/search-input";
import { Textarea } from "@/components/okui/textarea";
import { UrlInput } from "@/components/okui/url-input";
import { MessagesProvider } from "@/hooks/okui/use-messages";
import { FeedbackProvider, type FeedbackHandlers } from "@/lib/okui/feedback";
import { SearchIcon } from "@/lib/okui/icons/search";

type Probe = { feedback: string[]; submitted: string[] };

declare global {
  interface Window {
    __inputs?: Probe;
  }
}

const probe: Probe | undefined =
  typeof window === "undefined" ? undefined : (window.__inputs ??= { feedback: [], submitted: [] });

const handlers: FeedbackHandlers = {
  press: (detail) => probe?.feedback.push(`press:${detail.source}`),
};

const TYPES = [
  "text",
  "search",
  "email",
  "url",
  "tel",
  "number",
  "password",
  "date",
  "time",
] as const;

// A page of text controls for the browser specs. It is a fixture, not a demo.
export function Fixtures() {
  const [name, setName] = useState("Omar");
  const [width, setWidth] = useState(480);
  const [bio, setBio] = useState("");
  const [unnamed, setUnnamed] = useState(false);
  const [showRules, setShowRules] = useState(true);
  return (
    <FeedbackProvider handlers={handlers}>
      <main className="mx-auto flex max-w-3xl flex-col gap-8 p-6">
        <h1 className="text-2xl font-semibold">Input fixtures</h1>

        <section aria-label="Labels" className="flex flex-col gap-3">
          <Label htmlFor="fx-name" required>
            Full name
          </Label>
          <Input fullWidth id="fx-name" required placeholder="Full name" />
          <Label htmlFor="fx-off">Off one</Label>
          <Input fullWidth id="fx-off" disabled defaultValue="locked" />
          <Label htmlFor="fx-ro">Read-only</Label>
          <Input fullWidth id="fx-ro" readOnly defaultValue="read only text" />
          <Label htmlFor="fx-wrap">Wrapped</Label>
          <Input
            fullWidth
            id="fx-wrap"
            aria-invalid="true"
            defaultValue="wrong"
            data-testid="invalid"
          />
          <Input
            fullWidth
            aria-label="Valid one"
            data-valid=""
            defaultValue="right"
            data-testid="valid"
          />
          <Input
            fullWidth
            aria-label="Controlled"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <output data-testid="controlled">{name}</output>
        </section>

        <section aria-label="Sizes" className="flex flex-wrap items-center gap-3">
          {(["sm", "default", "lg"] as const).map((size) => (
            <div key={size} className="flex items-center gap-3">
              <Button size={size} data-testid={`button-${size}`}>
                {size}
              </Button>
              <Input
                fullWidth
                size={size}
                aria-label={`Input ${size}`}
                placeholder={size}
                data-testid={`input-${size}`}
              />
              <InputGroup fullWidth size={size} data-testid={`group-${size}`}>
                <InputGroupInput aria-label={`Group ${size}`} placeholder={size} />
              </InputGroup>
            </div>
          ))}
        </section>

        <section aria-label="Types" className="grid grid-cols-2 gap-3">
          {TYPES.map((type) => (
            <Input
              fullWidth
              key={type}
              type={type}
              aria-label={`Type ${type}`}
              data-testid={`type-${type}`}
            />
          ))}
          <Input fullWidth aria-label="Code" inputMode="numeric" data-testid="type-code" />
        </section>

        <section aria-label="Semantic fields" className="flex flex-col gap-3">
          <EmailInput fullWidth aria-label="Email field" data-testid="email-input" />
          <SearchInput fullWidth aria-label="Search field" data-testid="search-input" />
          <UrlInput fullWidth aria-label="URL field" data-testid="url-input" />
          <PasswordField fullWidth aria-label="Password field" data-testid="password-field" />
          <PasswordField fullWidth>
            <PasswordFieldInput aria-label="Signup password" data-testid="password-signup" />
            <PasswordFieldToggle />
            <PasswordFieldStrength />
            {showRules ? <PasswordFieldRules rules={["length"]} /> : null}
          </PasswordField>
          <Button variant="secondary" onClick={() => setShowRules((value) => !value)}>
            Toggle password rules
          </Button>
        </section>

        <section aria-label="Digits" className="flex flex-col gap-3">
          <Input fullWidth type="tel" aria-label="Phone" data-testid="digits-tel" />
          <Input fullWidth aria-label="Digits on" numerals="latin" data-testid="digits-on" />
          <Input fullWidth aria-label="Digits off" data-testid="digits-off" />
        </section>

        <section aria-label="Groups" className="flex flex-col gap-3">
          <InputGroup fullWidth data-testid="g-icon">
            <InputGroupInput aria-label="Search" placeholder="Search" />
            <InputGroupAddon>
              <Icon icon={SearchIcon} />
            </InputGroupAddon>
            <InputClear />
          </InputGroup>
          <MessagesProvider lang="ar">
            <InputGroup fullWidth data-testid="g-ar">
              <InputGroupInput aria-label="Arabic search" defaultValue="بحث" />
              <InputClear />
            </InputGroup>
          </MessagesProvider>
          <InputGroup fullWidth data-testid="g-text">
            <InputGroupInput aria-label="Website" defaultValue="omqkhafi" />
            <InputGroupAddon data-testid="g-prefix">
              <InputGroupText>https://</InputGroupText>
            </InputGroupAddon>
            <InputGroupAddon align="inline-end" data-testid="g-suffix">
              <InputGroupText>.dev</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup fullWidth data-testid="g-button">
            <InputGroupInput aria-label="Copy link" defaultValue="https://ui.omqkhafi.dev" />
            <InputGroupAddon align="inline-end">
              <Button variant="ghost" size="icon-xs" aria-label="Copy" data-testid="g-copy">
                <Icon icon={SearchIcon} />
              </Button>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup fullWidth data-testid="g-invalid">
            <InputGroupInput aria-label="Group invalid" aria-invalid="true" defaultValue="x" />
          </InputGroup>
          <InputGroup fullWidth data-testid="g-text-area">
            <InputGroupAddon align="block-start" data-testid="g-header">
              <InputGroupText>Notes</InputGroupText>
            </InputGroupAddon>
            <Textarea fullWidth aria-label="Group notes" value={bio} onValueChange={setBio} />
            <InputGroupAddon align="block-end" data-testid="g-footer">
              <InputGroupText data-testid="counter">{bio.length} / 200</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </section>

        <section aria-label="Textarea" className="flex flex-col gap-3">
          <form
            id="fx-form"
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              probe?.submitted.push(
                JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
              );
            }}
          >
            <Input fullWidth name="first" aria-label="First" defaultValue="Ali" />
            <Input fullWidth name="locked" aria-label="Locked" defaultValue="no" disabled />
            <Input fullWidth name="ro" aria-label="Read only form" defaultValue="yes" readOnly />
            <Textarea
              fullWidth
              name="note"
              aria-label="Note"
              defaultValue="hello"
              data-testid="note"
            />
            <div className="flex gap-3">
              <Button type="submit">Send</Button>
              <Button type="reset" variant="secondary">
                Reset
              </Button>
            </div>
          </form>
          <div style={{ width }} className="flex flex-col gap-2" data-testid="resizable">
            <Textarea fullWidth aria-label="Grows" data-testid="grow" />
          </div>
          <Button
            variant="secondary"
            onClick={() => setWidth((value) => (value === 480 ? 160 : 480))}
          >
            Narrow
          </Button>
          <Textarea fullWidth aria-label="Fixed" autoResize={false} data-testid="fixed" />
        </section>
        <section aria-label="Warnings" className="flex flex-col gap-3">
          <Button variant="ghost" onClick={() => setUnnamed(true)}>
            Mount unnamed
          </Button>
          {unnamed ? (
            <>
              <Input fullWidth data-testid="unnamed-input" />
              <Textarea fullWidth data-testid="unnamed-textarea" />
            </>
          ) : null}
        </section>
      </main>
    </FeedbackProvider>
  );
}

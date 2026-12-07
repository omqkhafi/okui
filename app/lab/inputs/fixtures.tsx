// SPDX-License-Identifier: Apache-2.0
"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import {
  Input,
  InputClear,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { Textarea } from "@/components/okui/textarea";
import { MessagesProvider } from "@/hooks/okui/use-messages";
import { FeedbackProvider, type FeedbackHandlers } from "@/lib/okui/feedback";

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
  return (
    <FeedbackProvider handlers={handlers}>
      <main className="mx-auto flex max-w-3xl flex-col gap-8 p-6">
        <h1 className="text-2xl font-semibold">Input fixtures</h1>

        <section aria-label="Labels" className="flex flex-col gap-3">
          <Label htmlFor="fx-name" required>
            Full name
          </Label>
          <Input id="fx-name" required placeholder="Full name" />
          <Label htmlFor="fx-off">Off one</Label>
          <Input id="fx-off" disabled defaultValue="locked" />
          <Label htmlFor="fx-ro">Read-only</Label>
          <Input id="fx-ro" readOnly defaultValue="read only text" />
          <Label htmlFor="fx-wrap">Wrapped</Label>
          <Input id="fx-wrap" aria-invalid="true" defaultValue="wrong" data-testid="invalid" />
          <Input aria-label="Valid one" data-valid="" defaultValue="right" data-testid="valid" />
          <Input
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
                size={size}
                aria-label={`Input ${size}`}
                placeholder={size}
                data-testid={`input-${size}`}
              />
              <InputGroup size={size} data-testid={`group-${size}`}>
                <InputGroupInput aria-label={`Group ${size}`} placeholder={size} />
              </InputGroup>
            </div>
          ))}
        </section>

        <section aria-label="Types" className="grid grid-cols-2 gap-3">
          {TYPES.map((type) => (
            <Input
              key={type}
              type={type}
              aria-label={`Type ${type}`}
              data-testid={`type-${type}`}
            />
          ))}
          <Input aria-label="Code" inputMode="numeric" data-testid="type-code" />
        </section>

        <section aria-label="Digits" className="flex flex-col gap-3">
          <Input type="tel" aria-label="Phone" data-testid="digits-tel" />
          <Input aria-label="Digits on" normalizeDigits data-testid="digits-on" />
          <Input aria-label="Digits off" data-testid="digits-off" />
        </section>

        <section aria-label="Groups" className="flex flex-col gap-3">
          <InputGroup data-testid="g-icon">
            <InputGroupInput aria-label="Search" placeholder="Search" />
            <InputGroupAddon>
              <Icon icon={Search01Icon} />
            </InputGroupAddon>
            <InputClear />
          </InputGroup>
          <MessagesProvider lang="ar">
            <InputGroup data-testid="g-ar">
              <InputGroupInput aria-label="Arabic search" defaultValue="بحث" />
              <InputClear />
            </InputGroup>
          </MessagesProvider>
          <InputGroup data-testid="g-text">
            <InputGroupInput aria-label="Website" defaultValue="omqkhafi" />
            <InputGroupAddon data-testid="g-prefix">
              <InputGroupText>https://</InputGroupText>
            </InputGroupAddon>
            <InputGroupAddon align="inline-end" data-testid="g-suffix">
              <InputGroupText>.dev</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup data-testid="g-button">
            <InputGroupInput aria-label="Copy link" defaultValue="https://ui.omqkhafi.dev" />
            <InputGroupAddon align="inline-end">
              <Button variant="ghost" size="icon-xs" aria-label="Copy" data-testid="g-copy">
                <Icon icon={Search01Icon} />
              </Button>
            </InputGroupAddon>
          </InputGroup>
          <InputGroup data-testid="g-invalid">
            <InputGroupInput aria-label="Group invalid" aria-invalid="true" defaultValue="x" />
          </InputGroup>
          <InputGroup data-testid="g-text-area">
            <InputGroupAddon align="block-start" data-testid="g-header">
              <InputGroupText>Notes</InputGroupText>
            </InputGroupAddon>
            <Textarea aria-label="Group notes" value={bio} onValueChange={setBio} />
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
            <Input name="first" aria-label="First" defaultValue="Ali" />
            <Input name="locked" aria-label="Locked" defaultValue="no" disabled />
            <Input name="ro" aria-label="Read only form" defaultValue="yes" readOnly />
            <Textarea name="note" aria-label="Note" defaultValue="hello" data-testid="note" />
            <div className="flex gap-3">
              <Button type="submit">Send</Button>
              <Button type="reset" variant="outline">
                Reset
              </Button>
            </div>
          </form>
          <div style={{ width }} className="flex flex-col gap-2" data-testid="resizable">
            <Textarea aria-label="Grows" data-testid="grow" />
          </div>
          <Button
            variant="outline"
            onClick={() => setWidth((value) => (value === 480 ? 160 : 480))}
          >
            Narrow
          </Button>
          <Textarea aria-label="Fixed" autoResize={false} data-testid="fixed" />
        </section>
        <section aria-label="Warnings" className="flex flex-col gap-3">
          <Button variant="ghost" onClick={() => setUnnamed(true)}>
            Mount unnamed
          </Button>
          {unnamed ? (
            <>
              <Input data-testid="unnamed-input" />
              <Textarea data-testid="unnamed-textarea" />
            </>
          ) : null}
        </section>
      </main>
    </FeedbackProvider>
  );
}

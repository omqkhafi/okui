// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/okui/button";
import { Checkbox, CheckboxGroup } from "@/components/okui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/okui/field";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { MessagesProvider } from "@/hooks/okui/use-messages";
import { FeedbackProvider, type FeedbackHandlers } from "@/lib/okui/feedback";

type Probe = {
  submitted: string[];
  events: string[];
  language?: (lang: string) => void;
};

declare global {
  interface Window {
    __choice?: Probe;
  }
}

const probe: Probe | undefined =
  typeof window === "undefined" ? undefined : (window.__choice ??= { submitted: [], events: [] });

// The form's entries as `name=value&name=value`, so a spec reads what a browser would send.
const record = (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  probe?.submitted.push(
    [...new FormData(event.currentTarget)].map(([name, value]) => `${name}=${value}`).join("&"),
  );
};

const topics = ["design", "code", "writing"] as const;
const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
] as const;

// A page of choices for the browser specs. It is a fixture, not a demo.
export function Fixtures() {
  const [lang, setLang] = useState("en");
  useEffect(() => {
    if (probe) probe.language = setLang;
  }, []);
  const handlers = useMemo<FeedbackHandlers>(
    () => ({
      toggle: (detail) => probe?.events.push(`toggle:${detail.source}:${detail.on}`),
      select: (detail) => probe?.events.push(`select:${detail.source}`),
      press: (detail) => probe?.events.push(`press:${detail.source}`),
    }),
    [],
  );

  return (
    <MessagesProvider lang={lang}>
      <FeedbackProvider handlers={handlers}>
        <main className="mx-auto flex max-w-3xl flex-col gap-10 p-6">
          <h1 className="text-2xl font-semibold">Choice fixtures</h1>

          <form id="cx-form" className="flex flex-col gap-4" onSubmit={record}>
            <Field orientation="horizontal">
              <Checkbox name="terms" value="yes" required />
              <FieldLabel>Accept the terms</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Checkbox name="news" value="weekly" defaultChecked />
              <FieldLabel>Weekly newsletter</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Checkbox name="mixed" value="m" defaultChecked="indeterminate" />
              <FieldLabel>Mixed</FieldLabel>
            </Field>
            <label className="flex w-fit items-center gap-2 text-sm">
              <Checkbox name="plain" value="p" />
              Plain label
            </label>
            <div className="flex gap-2">
              <Button type="submit">Submit</Button>
              <Button type="reset" variant="outline">
                Reset
              </Button>
            </div>
          </form>

          <section aria-label="Sizes" className="flex flex-col gap-4">
            <div id="cx-checkbox-sizes" className="flex items-center gap-6">
              {(["sm", "default", "lg"] as const).map((size) => (
                <label key={size} className="flex items-center gap-2 text-sm">
                  <Checkbox size={size} defaultChecked />
                  Size {size}
                </label>
              ))}
            </div>
            <div id="cx-radio-sizes" className="flex flex-col gap-4">
              <RadioGroup aria-label="Small" size="sm" defaultValue="a" className="flex gap-4">
                {["a", "b"].map((value) => (
                  <label key={value} className="flex items-center gap-2 text-sm">
                    <RadioGroupItem value={value} />
                    Small {value}
                  </label>
                ))}
              </RadioGroup>
              <RadioGroup aria-label="Large" size="lg" defaultValue="a" className="flex gap-4">
                {["a", "b"].map((value) => (
                  <label key={value} className="flex items-center gap-2 text-sm">
                    <RadioGroupItem value={value} />
                    Large {value}
                  </label>
                ))}
              </RadioGroup>
              <RadioGroup aria-label="Override" size="sm" defaultValue="a" className="flex gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="a" />
                  Inherits
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value="b" size="lg" />
                  Overrides
                </label>
              </RadioGroup>
            </div>
          </section>

          <form id="cx-group" className="flex flex-col gap-4" onSubmit={record}>
            <CheckboxGroup
              name="topics"
              aria-label="Topics"
              defaultValue={["design"]}
              allValues={[...topics]}
              data-testid="topics"
            >
              <label className="flex w-fit items-center gap-2 text-sm">
                <Checkbox parent />
                Select all
              </label>
              {topics.map((topic) => (
                <label key={topic} className="flex w-fit items-center gap-2 text-sm">
                  <Checkbox value={topic} />
                  {topic}
                </label>
              ))}
            </CheckboxGroup>
            <div className="flex gap-2">
              <Button type="submit">Save topics</Button>
              <Button type="reset" variant="outline">
                Reset topics
              </Button>
            </div>
          </form>

          <form id="cx-required" className="flex flex-col gap-6" onSubmit={record}>
            <Field name="channels">
              <FieldLabel>Channels</FieldLabel>
              <CheckboxGroup required>
                {["email", "sms"].map((value) => (
                  <label key={value} className="flex w-fit items-center gap-2 text-sm">
                    <Checkbox value={value} />
                    {value}
                  </label>
                ))}
              </CheckboxGroup>
              <FieldError match="valueMissing" />
            </Field>
            <Field name="plan">
              <FieldLabel>Plan</FieldLabel>
              <RadioGroup required>
                {plans.map((plan) => (
                  <label key={plan.value} className="flex w-fit items-center gap-2 text-sm">
                    <RadioGroupItem value={plan.value} />
                    {plan.label}
                  </label>
                ))}
              </RadioGroup>
              <FieldError match="valueMissing" />
            </Field>
            <Field name="agree" orientation="horizontal">
              <Checkbox required />
              <FieldLabel>I agree</FieldLabel>
              <FieldError match="valueMissing" />
            </Field>
            <Button type="submit">Send</Button>
          </form>

          <form id="cx-radio" className="flex flex-col gap-4" onSubmit={record}>
            <Field>
              <FieldLabel>Speed</FieldLabel>
              <RadioGroup name="speed" defaultValue="standard" data-testid="speed">
                {["standard", "express", "overnight"].map((value) => (
                  <label key={value} className="flex w-fit items-center gap-2 text-sm">
                    <RadioGroupItem value={value} />
                    {value}
                  </label>
                ))}
              </RadioGroup>
            </Field>
            <div className="flex gap-2">
              <Button type="submit">Ship</Button>
              <Button type="reset" variant="outline">
                Reset speed
              </Button>
            </div>
            <input aria-label="After the group" className="h-8 rounded border px-2" />
          </form>

          <section aria-label="Row" className="flex flex-col gap-4">
            <RadioGroup
              aria-label="Row"
              defaultValue="free"
              className="flex gap-8"
              data-testid="row"
            >
              {plans.map((plan) => (
                <label key={plan.value} className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value={plan.value} />
                  {plan.label}
                </label>
              ))}
            </RadioGroup>
          </section>

          <form
            id="cx-states"
            aria-label="States"
            className="flex flex-col gap-4"
            onSubmit={record}
          >
            <Field orientation="horizontal">
              <Checkbox disabled />
              <FieldLabel>Disabled</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Checkbox disabled defaultChecked />
              <FieldLabel>Disabled checked</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Checkbox readOnly defaultChecked name="locked" value="on" />
              <FieldLabel>Read only</FieldLabel>
            </Field>
            <Field orientation="horizontal" invalid>
              <Checkbox />
              <FieldLabel>Invalid</FieldLabel>
            </Field>
            <RadioGroup aria-label="Locked" defaultValue="free" readOnly className="flex gap-4">
              {plans.map((plan) => (
                <label key={plan.value} className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value={plan.value} />
                  {plan.label} (read only)
                </label>
              ))}
            </RadioGroup>
            <RadioGroup aria-label="Off" defaultValue="free" disabled className="flex gap-4">
              {plans.map((plan) => (
                <label key={plan.value} className="flex items-center gap-2 text-sm">
                  <RadioGroupItem value={plan.value} />
                  {plan.label} (disabled)
                </label>
              ))}
            </RadioGroup>
            <Button type="submit">Save states</Button>
          </form>

          <FieldSet id="cx-fieldset" disabled>
            <FieldLegend variant="label">Locked set</FieldLegend>
            <CheckboxGroup aria-label="Locked group" defaultValue={["a"]}>
              {["a", "b"].map((value) => (
                <label key={value} className="flex w-fit items-center gap-2 text-sm">
                  <Checkbox value={value} />
                  {value}
                </label>
              ))}
            </CheckboxGroup>
          </FieldSet>

          <section aria-label="Cards" className="flex flex-col gap-4">
            <RadioGroup aria-label="Plan card" defaultValue="pro" className="grid-cols-3">
              {plans.map((plan) => (
                <Field
                  key={plan.value}
                  orientation="horizontal"
                  className="relative rounded-xl border border-border p-3 has-data-checked:border-primary"
                >
                  <RadioGroupItem value={plan.value} />
                  <FieldContent>
                    <FieldLabel className="after:absolute after:inset-0">{plan.label}</FieldLabel>
                    <FieldDescription>Description</FieldDescription>
                  </FieldContent>
                </Field>
              ))}
            </RadioGroup>
          </section>
        </main>
      </FeedbackProvider>
    </MessagesProvider>
  );
}

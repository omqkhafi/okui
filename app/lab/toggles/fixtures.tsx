// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import { Switch } from "@/components/okui/switch";
import { Toggle, ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { MessagesProvider } from "@/hooks/okui/use-messages";
import { FeedbackProvider, type FeedbackHandlers } from "@/lib/okui/feedback";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";

type Probe = {
  submitted: string[];
  events: string[];
  /** The value each group reported last, as `value,value`. */
  values: Record<string, string>;
  language?: (lang: string) => void;
};

declare global {
  interface Window {
    __toggles?: Probe;
  }
}

const probe: Probe | undefined =
  typeof window === "undefined"
    ? undefined
    : (window.__toggles ??= { submitted: [], events: [], values: {} });

// The form's entries as `name=value&name=value`, so a spec reads what a browser would send.
const record = (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  probe?.submitted.push(
    [...new FormData(event.currentTarget)].map(([name, value]) => `${name}=${value}`).join("&"),
  );
};

const report = (name: string) => (value: readonly string[]) => {
  if (probe) probe.values[name] = value.join(",");
};

// A page of switches and toggles for the browser specs. It is a fixture, not a demo.
export function Fixtures() {
  const [lang, setLang] = useState("en");
  const [unlabeled, setUnlabeled] = useState(false);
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
          <h1 className="text-2xl font-semibold">Switch and Toggle fixtures</h1>

          <form id="sw-form" className="flex flex-col gap-4" onSubmit={record}>
            <Field orientation="horizontal">
              <Switch name="alerts" defaultChecked />
              <FieldLabel>Alerts</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Switch name="digest" value="weekly" />
              <FieldLabel>Weekly digest</FieldLabel>
            </Field>
            <Field orientation="horizontal" name="terms">
              <Switch required />
              <FieldLabel>Accept the terms</FieldLabel>
              <FieldError match="valueMissing" />
            </Field>
            <label className="flex w-fit items-center gap-2 text-sm">
              <Switch name="plain" />
              Plain label
            </label>
            <div className="flex gap-2">
              <Button type="submit">Submit</Button>
              <Button type="reset" variant="outline">
                Reset
              </Button>
            </div>
          </form>

          <section aria-label="Switch sizes" id="sw-sizes" className="flex items-center gap-6">
            {(["sm", "default", "lg"] as const).map((size) => (
              <label key={size} className="flex items-center gap-2 text-sm">
                <Switch size={size} defaultChecked />
                Size {size}
              </label>
            ))}
          </section>

          <section aria-label="Switch states" className="flex flex-col gap-3">
            <label className="flex w-fit items-center gap-2 text-sm">
              <Switch disabled defaultChecked />
              Disabled on
            </label>
            <label className="flex w-fit items-center gap-2 text-sm">
              <Switch disabled />
              Disabled off
            </label>
            <label className="flex w-fit items-center gap-2 text-sm">
              <Switch disabled size="sm" />
              Disabled small
            </label>
            <label className="flex w-fit items-center gap-2 text-sm">
              <Switch readOnly name="locked" defaultChecked />
              Read only
            </label>
            <Field orientation="horizontal" invalid>
              <Switch />
              <FieldLabel>Invalid</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Switch defaultChecked />
              <FieldContent>
                <FieldLabel>With a description</FieldLabel>
                <FieldDescription>Said after the label.</FieldDescription>
              </FieldContent>
            </Field>
          </section>

          <section aria-label="Toggles" className="flex flex-wrap items-center gap-3">
            <Toggle>Pin</Toggle>
            <Toggle variant="outline">Outline</Toggle>
            <Toggle disabled defaultPressed>
              Disabled pressed
            </Toggle>
            <Toggle aria-label="Next" variant="outline">
              <Icon icon={ChevronRightIcon} />
            </Toggle>
            {(["sm", "default", "lg"] as const).map((size) => (
              <Toggle key={size} size={size} data-testid={`toggle-${size}`}>
                Size {size}
              </Toggle>
            ))}
          </section>

          <section aria-label="Toggle groups" className="flex flex-col gap-4">
            <ToggleGroup
              multiple
              aria-label="Formatting"
              data-testid="format"
              onValueChange={report("format")}
            >
              <ToggleGroupItem value="bold" aria-label="Bold">
                <Icon icon={TextBoldIcon} />
              </ToggleGroupItem>
              <ToggleGroupItem value="italic" aria-label="Italic">
                <Icon icon={TextItalicIcon} />
              </ToggleGroupItem>
              <ToggleGroupItem value="underline">Underline</ToggleGroupItem>
            </ToggleGroup>

            <ToggleGroup
              aria-label="View"
              data-testid="view"
              defaultValue={["list"]}
              onValueChange={report("view")}
            >
              <ToggleGroupItem value="list">List</ToggleGroupItem>
              <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
              <ToggleGroupItem value="table">Table</ToggleGroupItem>
            </ToggleGroup>

            <ToggleGroup
              aria-label="Alignment"
              data-testid="align"
              defaultValue={["start"]}
              deselectable={false}
              onValueChange={report("align")}
            >
              <ToggleGroupItem value="start">Start</ToggleGroupItem>
              <ToggleGroupItem value="center">Center</ToggleGroupItem>
              <ToggleGroupItem value="end">End</ToggleGroupItem>
            </ToggleGroup>

            <ToggleGroup
              multiple
              spacing={0}
              variant="outline"
              aria-label="Joined"
              data-testid="joined"
              defaultValue={["b"]}
            >
              <ToggleGroupItem value="a">A</ToggleGroupItem>
              <ToggleGroupItem value="b">B</ToggleGroupItem>
              <ToggleGroupItem value="c">C</ToggleGroupItem>
            </ToggleGroup>

            <ToggleGroup
              spacing={0}
              aria-label="Joined plain"
              data-testid="joined-plain"
              defaultValue={["b"]}
            >
              <ToggleGroupItem value="a">A</ToggleGroupItem>
              <ToggleGroupItem value="b">B</ToggleGroupItem>
              <ToggleGroupItem value="c">C</ToggleGroupItem>
            </ToggleGroup>

            <ToggleGroup
              multiple
              spacing={0}
              variant="outline"
              orientation="vertical"
              aria-label="Vertical"
              data-testid="vertical"
            >
              <ToggleGroupItem value="a">A</ToggleGroupItem>
              <ToggleGroupItem value="b">B</ToggleGroupItem>
              <ToggleGroupItem value="c">C</ToggleGroupItem>
            </ToggleGroup>

            <ToggleGroup multiple aria-label="With a disabled item" data-testid="blocked">
              <ToggleGroupItem value="a">One</ToggleGroupItem>
              <ToggleGroupItem value="b" disabled>
                Two
              </ToggleGroupItem>
              <ToggleGroupItem value="c">Three</ToggleGroupItem>
            </ToggleGroup>

            <FieldSet>
              <FieldLegend variant="label">Text style</FieldLegend>
              <ToggleGroup multiple data-testid="fieldset-group">
                <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
                <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
              </ToggleGroup>
            </FieldSet>

            <Button variant="outline" size="sm" type="button" onClick={() => setUnlabeled(true)}>
              Mount unlabeled
            </Button>
            {unlabeled ? (
              <>
                <Toggle>
                  <Icon icon={TextBoldIcon} />
                </Toggle>
                <ToggleGroup>
                  <ToggleGroupItem value="a">A</ToggleGroupItem>
                </ToggleGroup>
              </>
            ) : null}
            <Button variant="outline" size="sm" type="button" id="before">
              Before
            </Button>
            <Button variant="outline" size="sm" type="button" id="after">
              After
            </Button>
          </section>
        </main>
      </FeedbackProvider>
    </MessagesProvider>
  );
}

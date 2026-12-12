// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { TagInput, type TagItem, type TagValue } from "@/components/okui/tag-input";

const FRAMEWORKS = ["Next.js", "Astro", "Remix", "SvelteKit", "Nuxt"];
const PEOPLE: TagItem[] = [
  { value: "u-1", label: "Hollis Grant" },
  { value: "u-2", label: "Inès Moreau" },
];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function search(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(
      () =>
        resolve(
          ["Cairo", "Dubai", "Doha"].filter((city) =>
            city.toLowerCase().includes(query.toLowerCase()),
          ),
        ),
      150,
    );
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

function Printed({ id, value }: { id: string; value: unknown }) {
  return (
    <output data-testid={`${id}-value`} className="block font-mono text-xs text-muted-foreground">
      {JSON.stringify(value)}
    </output>
  );
}

export function Fixtures() {
  const [basic, setBasic] = useState<string[]>(["design"]);
  const [people, setPeople] = useState<TagValue[]>([PEOPLE[0]!]);
  const [log, setLog] = useState<string[]>([]);
  const [sent, setSent] = useState<string[][]>([]);
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Tag Input fixtures</h1>

      <section className="flex flex-col gap-1">
        <TagInput
          aria-label="Basic"
          value={basic}
          onValueChange={(next, details) => {
            setBasic(next);
            setLog((lines) => [
              ...lines,
              `${details.reason}:${details.added.length}:${details.removed.length}`,
            ]);
          }}
          fullWidth
        />
        <Printed id="basic" value={basic} />
        <output data-testid="basic-log" className="block font-mono text-xs">
          {log.join(" ")}
        </output>
      </section>

      <section className="flex flex-col gap-1">
        <TagInput aria-label="Suggest" suggestions={FRAMEWORKS} fullWidth />
      </section>

      <section className="flex flex-col gap-1">
        <TagInput aria-label="List only" creatable={false} suggestions={FRAMEWORKS} fullWidth />
      </section>

      <section className="flex flex-col gap-1">
        <TagInput aria-label="Async" loadSuggestions={search} fullWidth />
      </section>

      <section className="flex flex-col gap-1">
        <TagInput
          aria-label="Limits"
          max={3}
          maxLength={8}
          showCount
          defaultValue={["one"]}
          fullWidth
        />
      </section>

      <section className="flex flex-col gap-1">
        <TagInput
          aria-label="Validate"
          pattern={EMAIL}
          defaultValue={["sara@example.com", "omar@example"]}
          fullWidth
        />
      </section>

      <section className="flex flex-col gap-1">
        <TagInput aria-label="Reject" rejectInvalid pattern={EMAIL} fullWidth />
      </section>

      <section className="flex flex-col gap-1">
        <TagInput aria-label="Dupes" allowDuplicates defaultValue={["red"]} fullWidth />
      </section>

      <section className="flex flex-col gap-1">
        <TagInput
          aria-label="Objects"
          suggestions={PEOPLE}
          creatable={false}
          value={people}
          onValueChange={setPeople}
          fullWidth
        />
        <Printed id="objects" value={people} />
      </section>

      <section className="flex flex-col gap-1">
        <TagInput
          aria-label="Collapse"
          maxVisible={2}
          clearable
          defaultValue={["a", "b", "c", "d"]}
          fullWidth
        />
      </section>

      <section className="flex flex-col gap-1">
        <TagInput aria-label="Read only" readOnly defaultValue={["fixed"]} fullWidth />
        <TagInput aria-label="Disabled" disabled defaultValue={["fixed"]} fullWidth />
      </section>

      <section className="flex flex-col gap-1">
        <TagInput
          aria-label="Numerals"
          numerals="arabic"
          max={5}
          showCount
          defaultValue={["a1", "b2"]}
          fullWidth
        />
      </section>

      <form
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setSent((all) => [
            ...all,
            new FormData(event.currentTarget).getAll("topics") as string[],
          ]);
        }}
      >
        <TagInput aria-label="Form" name="topics" required fullWidth />
        <TagInput
          aria-label="Joined"
          name="joined"
          submitSeparator=","
          defaultValue={["x", "y"]}
          fullWidth
        />
        <Button type="submit">Send</Button>
        <output data-testid="form-sent" className="block font-mono text-xs">
          {JSON.stringify(sent)}
        </output>
      </form>
    </main>
  );
}

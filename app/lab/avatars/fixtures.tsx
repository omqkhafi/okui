// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";

// A fixture page for the browser specs, with pictures that take as long as the spec says.
const picture = (query: string) => `/lab/avatar-image?${query}`;

const PEOPLE = [
  { id: "p1", name: "Ada Lovelace", color: "blue" },
  { id: "p2", name: "نورة العتيبي", color: "green" },
  { id: "p3", name: "Grace Hopper", color: "rose" },
  { id: "p4", name: "عبد الله الجوهرة", color: "blue" },
  { id: "p5", name: "Linus", color: "green" },
  { id: "p6", name: "Margaret H. Hamilton", color: "rose" },
];

export function Fixtures() {
  const [pressed, setPressed] = React.useState(0);
  const [expanded, setExpanded] = React.useState(false);
  const [shown, setShown] = React.useState(3);
  const [again, setAgain] = React.useState(false);
  const rest = PEOPLE.length - 3;
  const visible = expanded ? PEOPLE : PEOPLE.slice(0, 3);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-10 p-6">
      <h1 className="text-2xl font-semibold">Avatar fixtures</h1>

      <section aria-label="Sizes" className="flex items-center gap-4">
        {(["sm", "default", "lg", "xl"] as const).map((size) => (
          <Avatar key={size} size={size} name="Ada Lovelace" data-testid={`size-${size}`}>
            <AvatarFallback />
          </Avatar>
        ))}
      </section>

      <section aria-label="Shapes" className="flex items-center gap-4">
        <Avatar data-testid="shape-default" name="Ada Lovelace" />
        <Avatar data-testid="shape-circle" shape="circle" name="Ada Lovelace" />
        <Avatar data-testid="shape-rounded" shape="rounded" name="Ada Lovelace" />
        <Avatar data-testid="shape-class" className="rounded-[3px]" name="Ada Lovelace" />
      </section>

      <section aria-label="Names" className="flex flex-wrap items-center gap-4">
        <Avatar data-testid="name-latin" name="Ada Lovelace" />
        <Avatar data-testid="name-arabic" name="نورة العتيبي" />
        <Avatar data-testid="name-single" name="Linus" />
        <Avatar data-testid="name-none" />
        <Avatar data-testid="name-children" name="Ada Lovelace">
          <AvatarFallback>AL!</AvatarFallback>
        </Avatar>
      </section>

      <section aria-label="Image states" className="flex flex-wrap items-center gap-4">
        <Avatar data-testid="state-idle" name="Idle">
          <AvatarImage />
          <AvatarFallback />
        </Avatar>
        <Avatar data-testid="state-loading" name="Loading">
          <AvatarImage src={picture("delay=8000&color=blue")} />
          <AvatarFallback />
        </Avatar>
        <Avatar data-testid="state-loaded" name="Loaded">
          <AvatarImage src={picture("color=green")} data-testid="state-loaded-image" />
          <AvatarFallback />
        </Avatar>
        <Avatar data-testid="state-error" name="Error">
          <AvatarImage src={picture("fail=1")} />
          <AvatarFallback />
        </Avatar>
        <Avatar data-testid="state-delayed" name="Delayed">
          <AvatarImage src={picture("delay=8000&color=rose")} />
          <AvatarFallback delay={600} data-testid="state-delayed-fallback" />
        </Avatar>
        <Avatar data-testid="state-slow" name="Slow">
          <AvatarImage src={picture("delay=800&color=rose")} data-testid="state-slow-image" />
          <AvatarFallback />
        </Avatar>
        <Avatar data-testid="state-cached" name="Cached">
          <AvatarImage src={picture("cache=1&color=blue")} />
          <AvatarFallback />
        </Avatar>
        {again ? (
          <Avatar data-testid="state-cached-again" name="Cached">
            <AvatarImage
              src={picture("cache=1&color=blue")}
              data-testid="state-cached-again-image"
            />
            <AvatarFallback />
          </Avatar>
        ) : null}
        <Button
          data-testid="mount-again"
          variant="secondary"
          size="sm"
          onClick={() => setAgain(true)}
        >
          Mount again
        </Button>
      </section>

      <section aria-label="Badge" className="flex items-center gap-4">
        {(["sm", "default", "lg", "xl"] as const).map((size) => (
          <Avatar key={size} size={size} name="Ada Lovelace" data-testid={`badge-${size}`}>
            <AvatarFallback />
            <AvatarBadge label="Online" data-testid={`dot-${size}`} />
          </Avatar>
        ))}
        <Avatar name="No label" data-testid="badge-unlabeled">
          <AvatarFallback />
          <AvatarBadge data-testid="dot-unlabeled" />
        </Avatar>
      </section>

      <section aria-label="Interactive" className="flex items-center gap-4">
        <Avatar
          data-testid="interactive"
          name="Ada Lovelace"
          render={<button type="button" />}
          onClick={() => setPressed((n) => n + 1)}
        >
          <AvatarImage src={picture("delay=8000&color=blue")} />
          <AvatarFallback delay={600} />
        </Avatar>
        <span data-testid="pressed">{pressed}</span>
        <Avatar
          data-testid="interactive-loaded"
          name="Grace Hopper"
          render={<button type="button" />}
        >
          <AvatarImage src={picture("color=rose")} />
          <AvatarFallback />
        </Avatar>
      </section>

      <section aria-label="Groups" className="flex flex-col gap-6">
        <AvatarGroup aria-label="Team" data-testid="group">
          {PEOPLE.slice(0, 5).map((person) => (
            <Avatar key={person.id} name={person.name} data-testid={`g-${person.id}`}>
              <AvatarImage src={picture(`color=${person.color}`)} />
              <AvatarFallback />
            </Avatar>
          ))}
          <AvatarGroupCount count={3} data-testid="g-count" />
        </AvatarGroup>

        <AvatarGroup aria-label="Project members" size="lg" data-testid="group-expand">
          {visible.map((person) => (
            <Avatar key={person.id} name={person.name} data-testid={`e-${person.id}`}>
              <AvatarFallback />
            </Avatar>
          ))}
          <AvatarGroupCount
            count={rest}
            expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            data-testid="e-count"
          >
            {expanded ? "−" : undefined}
          </AvatarGroupCount>
        </AvatarGroup>

        <div className="flex items-center gap-4">
          <AvatarGroup aria-label="Reviewers" size="sm" data-testid="group-add">
            {PEOPLE.slice(0, shown).map((person) => (
              <Avatar key={person.id} name={person.name} data-testid={`a-${person.id}`}>
                <AvatarFallback />
              </Avatar>
            ))}
          </AvatarGroup>
          <Button
            data-testid="add"
            variant="secondary"
            size="sm"
            onClick={() => setShown((n) => Math.min(n + 1, PEOPLE.length))}
          >
            Add
          </Button>
        </div>

        <AvatarGroup data-testid="group-unlabeled">
          <Avatar name="Ada Lovelace" />
          <Avatar name="Grace Hopper" />
        </AvatarGroup>
      </section>
    </main>
  );
}

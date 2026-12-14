// SPDX-License-Identifier: Apache-2.0
"use client";

import { createAgent } from "@ui-sdk/react/agent";
import { useState } from "react";

import { Button, ButtonGroup } from "@/components/okui/button";
import { FeedbackProvider, type FeedbackHandlers } from "@/lib/okui/feedback";

type Deferred = { resolve: () => void; reject: () => void };

// What the Playwright specs read and drive. Presses wait on `queue` until a spec settles them.
type Probe = {
  queue: Deferred[];
  log: string[];
  feedback: { event: string; source: string }[];
  settle: (how: "resolve" | "reject") => void;
};

declare global {
  interface Window {
    __agent?: ReturnType<typeof createAgent>;
    __probe?: Probe;
  }
}

const probe: Probe | undefined =
  typeof window === "undefined"
    ? undefined
    : (window.__probe ??= {
        queue: [],
        log: [],
        feedback: [],
        settle(how) {
          probe?.queue.shift()?.[how]();
        },
      });

// The bridge is created before the page renders, as the UI SDK asks.
if (typeof window !== "undefined") window.__agent ??= createAgent();

const handlers: FeedbackHandlers = Object.fromEntries(
  ["press", "success", "error"].map((event) => [
    event,
    (detail: { source: string }) => probe?.feedback.push({ event, source: detail.source }),
  ]),
);

const wait = () => new Promise<void>((resolve, reject) => probe?.queue.push({ resolve, reject }));

// A page of Buttons for the browser specs and the agent contract. It is a fixture, not a demo.
export function Harness() {
  const [log, setLog] = useState("");
  const [unlabeled, setUnlabeled] = useState(false);
  const note = (text: string) => {
    probe?.log.push(text);
    setLog((entries) => `${entries},${text}`);
  };
  return (
    <FeedbackProvider handlers={handlers}>
      <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
        <h1 className="text-2xl font-semibold">Button harness</h1>
        <div className="flex flex-wrap items-center justify-start gap-3">
          <Button onClick={() => note("plain")}>Plain</Button>
          <Button disabled onClick={() => note("disabled")}>
            Disabled one
          </Button>
          <Button disabled focusableWhenDisabled onClick={() => note("focusable")}>
            Focusable disabled
          </Button>
          <Button onClick={wait}>Pending one</Button>
        </div>
        <div className="flex items-center justify-start gap-3">
          <Button
            data-testid="stateful"
            loadingText="Saving"
            successText="Saved"
            errorText="Failed"
            onClick={wait}
          >
            Stateful
          </Button>
        </div>
        <div className="flex items-center justify-start gap-3">
          <Button
            data-testid="morph"
            variant="secondary"
            loadingText="A much longer loading label"
            successText="OK"
            onClick={wait}
          >
            Go
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-start gap-3">
          <Button ripple variant="secondary">
            Ripple on
          </Button>
          <Button variant="secondary">Ripple off</Button>
          <Button variant="secondary" render={<a href="#docs" />}>
            Open docs
          </Button>
          <Button variant="destructive" onClick={() => note("delete")}>
            Delete account
          </Button>
          <Button variant="destructive" agentConfirm={false} onClick={() => note("discard")}>
            Discard draft
          </Button>
          <Button size="icon" aria-label="Add item" onClick={() => note("add")}>
            +
          </Button>
          <Button size="xs">Tiny</Button>
        </div>
        <div className="flex flex-wrap items-start gap-6">
          <ButtonGroup aria-label="Horizontal group" data-testid="group-h">
            <Button variant="secondary">Back</Button>
            <Button
              variant="secondary"
              loadingText="Working"
              successText="Done it"
              onClick={wait}
              data-testid="group-stateful"
            >
              Run
            </Button>
            <Button variant="secondary">Next</Button>
          </ButtonGroup>
          <ButtonGroup orientation="vertical" aria-label="Vertical group" data-testid="group-v">
            <Button variant="secondary">One</Button>
            <Button variant="secondary">Two</Button>
            <Button variant="secondary">Three</Button>
          </ButtonGroup>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" onClick={() => setUnlabeled(true)}>
            Mount unlabeled
          </Button>
          {unlabeled ? (
            <>
              <Button size="icon">+</Button>
              <ButtonGroup>
                <Button variant="secondary">A</Button>
              </ButtonGroup>
            </>
          ) : null}
        </div>
        <p id="docs" data-testid="log">
          {log}
        </p>
      </main>
    </FeedbackProvider>
  );
}

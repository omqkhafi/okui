// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Checkbox } from "@/components/okui/checkbox";
import { ConfirmButton } from "@/components/okui/confirm-button";
import { Icon } from "@/components/okui/icon";
import { Kbd } from "@/components/okui/kbd";
import { Meter } from "@/components/okui/meter";
import { Segmented } from "@/components/okui/segmented";
import { Switch } from "@/components/okui/switch";
import { Toaster, useToaster } from "@/components/okui/toast";
import { CommandIcon } from "@/lib/okui/icons/command";
import { PackageIcon } from "@/lib/okui/icons/package";
import { RocketIcon } from "@/lib/okui/icons/rocket";
import { cn } from "@/lib/utils";

import type { Content } from "../../../_lib/create-content";

type C = Content["launch"];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Launch scene: release control room with readiness meter, gates, feature flags, timeline, and Kbd shortcuts. */
export default function LaunchScene({ c }: { c: C }) {
  const toast = useToaster();
  const [stage, setStage] = useState("half");
  const [gates, setGates] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(c.gates.map((g) => [g.id, g.done])),
  );
  const [flags, setFlags] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(c.flags.map((f) => [f.id, f.on])),
  );

  const passedCount = c.gates.filter((g) => gates[g.id]).length;
  const readiness = Math.round((passedCount / c.gates.length) * 100);

  return (
    <div className="relative flex flex-col gap-6 bg-background p-4 text-foreground @2xl:p-8">
      <Card className="overflow-hidden">
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-(--ok-radius-control) bg-primary text-primary-foreground shadow-sm"
              >
                <Icon icon={RocketIcon} size={18} />
              </span>
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold tracking-tight">{c.title}</h2>
                  <Badge variant="secondary" className="font-mono tabular-nums">
                    {c.version}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{c.subtitle}</p>
              </div>
            </div>

            <ConfirmButton
              label={c.publish}
              prompt={c.publishPrompt}
              confirmLabel={c.publishConfirm}
              pendingLabel={c.publishPending}
              doneLabel={c.publishDone}
              onConfirm={async () => {
                await wait(700);
                toast.success(c.publishedToast);
              }}
            />
          </div>

          <Meter
            label={c.readinessLabel}
            value={readiness}
            segments={c.gates.length}
            tone={readiness === 100 ? "success" : "default"}
            showValue
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 @4xl:grid-cols-12">
        <Card className="@4xl:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle as="h3">{c.gatesTitle}</CardTitle>
              <Badge variant={readiness === 100 ? "success" : "secondary"} className="tabular-nums">
                {passedCount}/{c.gates.length}
              </Badge>
            </div>
            <CardDescription>{c.gatesNote}</CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-2.5">
            {c.gates.map((gate) => {
              const checked = Boolean(gates[gate.id]);
              return (
                <label
                  key={gate.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-(--ok-radius-control) px-3.5 py-3 transition-colors",
                    checked ? "bg-(--ok-fill-1)" : "bg-(--ok-fill-1)/55 hover:bg-(--ok-fill-1)",
                  )}
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(v) =>
                      setGates((prev) => ({ ...prev, [gate.id]: Boolean(v) }))
                    }
                  />
                  <div className="min-w-0 flex-1 leading-snug">
                    <p
                      className={cn(
                        "text-xs font-medium",
                        checked && "text-muted-foreground line-through",
                      )}
                    >
                      {gate.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{gate.detail}</p>
                  </div>
                </label>
              );
            })}
          </CardContent>
        </Card>

        <Card className="@4xl:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle as="h3">{c.flagsTitle}</CardTitle>
                <CardDescription>{c.flagsNote}</CardDescription>
              </div>
              <Segmented
                size="sm"
                aria-label={c.stageLabel}
                value={stage}
                onValueChange={(next) => next && setStage(next)}
                options={[
                  { value: "canary", label: c.stages.canary },
                  { value: "half", label: c.stages.half },
                  { value: "full", label: c.stages.full },
                ]}
              />
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-3">
            {c.flags.map((flag) => {
              const isOn = Boolean(flags[flag.id]);
              return (
                <div
                  key={flag.id}
                  className="flex items-center justify-between gap-4 rounded-(--ok-radius-control) bg-(--ok-fill-1) px-4 py-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{flag.title}</span>
                      <Badge variant={isOn ? "success" : "secondary"}>{flag.tag}</Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{flag.text}</p>
                  </div>
                  <Switch
                    aria-label={flag.title}
                    checked={isOn}
                    onCheckedChange={(checked) =>
                      setFlags((prev) => ({ ...prev, [flag.id]: checked }))
                    }
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 @4xl:grid-cols-12">
        <Card className="@4xl:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Icon icon={PackageIcon} size={15} className="text-muted-foreground" />
              <CardTitle as="h3">{c.timelineTitle}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {c.timeline.map((step, i) => (
              <div key={step.title} className="relative flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1 size-2.5 rounded-full",
                      step.tone === "success"
                        ? "bg-(--success)"
                        : step.tone === "info"
                          ? "bg-primary"
                          : "bg-muted-foreground/45",
                    )}
                  />
                  {i < c.timeline.length - 1 && (
                    <span aria-hidden="true" className="mt-1.5 h-7 w-px bg-(--ok-fill-2)" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-xs font-semibold">{step.title}</p>
                    <span className="text-[11px] text-muted-foreground tabular-nums" dir="ltr">
                      {step.time}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{step.detail}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="@4xl:col-span-3">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Icon icon={CommandIcon} size={15} className="text-muted-foreground" />
              <CardTitle as="h3">{c.shortcutsTitle}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {c.shortcuts.map((sc) => (
              <div key={sc.label} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">{sc.label}</span>
                <Kbd keys={sc.keys} size="sm" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-destructive/5 @4xl:col-span-4">
          <CardHeader>
            <CardTitle as="h3" className="text-destructive">
              {c.rollbackTitle}
            </CardTitle>
            <CardDescription>{c.rollbackNote}</CardDescription>
          </CardHeader>
          <CardContent>
            <ConfirmButton
              variant="destructive"
              label={c.rollbackAction}
              prompt={c.rollbackPrompt}
              confirmLabel={c.rollbackConfirm}
              pendingLabel={c.rollbackPending}
              doneLabel={c.rollbackDone}
              onConfirm={() => wait(800)}
            />
          </CardContent>
        </Card>
      </div>

      <Toaster toaster={toast} />
    </div>
  );
}

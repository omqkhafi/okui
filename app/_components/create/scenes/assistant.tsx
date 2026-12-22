// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Checkbox } from "@/components/okui/checkbox";
import { ConfirmButton } from "@/components/okui/confirm-button";
import { Icon } from "@/components/okui/icon";
import { Kbd } from "@/components/okui/kbd";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { Meter } from "@/components/okui/meter";
import { Segmented } from "@/components/okui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Textarea } from "@/components/okui/textarea";
import { Toaster, useToaster } from "@/components/okui/toast";
import { AttachmentIcon } from "@/lib/okui/icons/attachment";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { FileCodeIcon } from "@/lib/okui/icons/file-code";
import { MenuIcon } from "@/lib/okui/icons/menu";
import { SendIcon } from "@/lib/okui/icons/send";
import { SparklesIcon } from "@/lib/okui/icons/sparkles";
import { TerminalIcon } from "@/lib/okui/icons/terminal";
import { cn } from "@/lib/utils";

import type { Content } from "../../../_lib/create-content";

type C = Content["assistant"];

type Turn = { id: string; role: "user" | "assistant"; text: string };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** AI Studio scene: agent workspace with reasoning trace, tool runs, diff patch, plan, and live prompt composer. */
export default function AssistantScene({ c }: { c: C }) {
  const toast = useToaster();
  const [threadId, setThreadId] = useState(c.threads[0]?.id ?? "t1");
  const [mode, setMode] = useState("build");
  const [model, setModel] = useState(c.models[0]?.id ?? "neon");
  const [thoughtOpen, setThoughtOpen] = useState(true);
  const [planDone, setPlanDone] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(c.planItems.map((item) => [item.id, item.done])),
  );
  const [prompt, setPrompt] = useState("");
  const [extraTurns, setExtraTurns] = useState<Turn[]>([]);

  const completedPlan = c.planItems.filter((item) => planDone[item.id]).length;
  const budgetPct = Math.min(96, 58 + extraTurns.length * 6);

  function submitPrompt(text: string) {
    const clean = text.trim();
    if (!clean) return;
    const id = `turn-${Date.now()}`;
    setExtraTurns((prev) => [
      ...prev,
      { id: `${id}-u`, role: "user", text: clean },
      { id: `${id}-a`, role: "assistant", text: c.followUpReply },
    ]);
    setPrompt("");
    toast.success(c.sentToast);
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitPrompt(prompt);
  }

  return (
    <div className="relative grid min-h-164 grid-cols-1 bg-background text-foreground @4xl:grid-cols-[15.5rem_minmax(0,1fr)] @6xl:grid-cols-[15.5rem_minmax(0,1fr)_16.5rem]">
      <aside className="hidden flex-col justify-between gap-5 bg-(--ok-fill-1) p-3.5 @4xl:flex">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 px-1.5 pt-1">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="grid size-7 place-items-center rounded-(--ok-radius-control) bg-primary text-primary-foreground shadow-sm"
              >
                <Icon icon={SparklesIcon} size={15} />
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold tracking-tight">{c.brand}</p>
                <p className="text-[11px] text-muted-foreground">{c.workspace}</p>
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            className="w-full justify-center bg-card shadow-sm hover:bg-card"
            onClick={() => setExtraTurns([])}
          >
            <Icon icon={SparklesIcon} size={15} />
            <span>{c.newChat}</span>
          </Button>

          <div className="flex flex-col gap-1.5">
            <p className="px-2 text-[11px] font-medium text-muted-foreground">{c.threadsTitle}</p>
            <nav aria-label={c.brand} className="flex flex-col gap-1">
              {c.threads.map((t) => {
                const active = t.id === threadId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThreadId(t.id)}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-(--ok-radius-control) px-2.5 py-2 text-start text-xs transition-all",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "bg-card font-medium text-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          t.status === "ready" ? "bg-(--success)" : "bg-muted-foreground/40",
                        )}
                      />
                      <span className="truncate">{t.title}</span>
                    </span>
                    <span className="shrink-0 text-[10px] text-muted-foreground tabular-nums">
                      {t.time}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="px-2 text-[11px] font-medium text-muted-foreground">{c.contextTitle}</p>
            <div className="flex flex-col gap-1">
              {c.files.map((f) => (
                <div
                  key={f.name}
                  className="flex items-center justify-between gap-2 rounded-(--ok-radius-control) px-2.5 py-1.5 text-xs text-muted-foreground"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon icon={FileCodeIcon} size={14} className="shrink-0" />
                    <span className="truncate font-medium text-foreground/85" dir="ltr">
                      {f.name}
                    </span>
                  </span>
                  <span className="shrink-0 text-[10px] tabular-nums">{f.lines}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-(--ok-radius-surface) bg-card p-3 shadow-sm">
          <Meter label={c.budgetLabel} value={budgetPct} showValue size="sm" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 @2xl:px-6">
          <div className="flex items-center gap-2.5">
            <Menu onAction={(v) => setThreadId(String(v))}>
              <MenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="@4xl:hidden"
                    aria-label={c.threadsTitle}
                  />
                }
              >
                <Icon icon={MenuIcon} />
              </MenuTrigger>
              <MenuContent>
                {c.threads.map((t) => (
                  <MenuItem key={t.id} value={t.id}>
                    {t.title}
                  </MenuItem>
                ))}
              </MenuContent>
            </Menu>
            <h2 className="text-base font-semibold tracking-tight">
              {c.threads.find((t) => t.id === threadId)?.title ?? c.brand}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Segmented
              size="sm"
              aria-label={c.brand}
              value={mode}
              onValueChange={(next) => next && setMode(next)}
              options={[
                { value: "build", label: c.modes.build },
                { value: "plan", label: c.modes.plan },
                { value: "ask", label: c.modes.ask },
              ]}
            />
            <Select value={model} onValueChange={(next) => setModel(String(next))}>
              <SelectTrigger aria-label={c.modelLabel} className="w-32" />
              <SelectContent>
                {c.models.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 pb-5 @2xl:px-6">
          <div className="flex justify-end">
            <div className="max-w-xl rounded-(--ok-radius-surface) bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground shadow-sm">
              {c.userPrompt}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-(--ok-radius-surface) bg-(--ok-fill-1) p-3.5">
              <button
                type="button"
                aria-expanded={thoughtOpen}
                onClick={() => setThoughtOpen((open) => !open)}
                className="flex w-full items-center justify-between gap-2 text-start text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex items-center gap-2">
                  <Icon icon={SparklesIcon} size={14} />
                  <span>{c.thoughtSummary}</span>
                </span>
                <Icon
                  icon={ChevronDownIcon}
                  size={14}
                  className={cn("transition-transform duration-200", thoughtOpen && "rotate-180")}
                />
              </button>
              {thoughtOpen && (
                <ul className="mt-3 flex flex-col gap-1.5 ps-5 text-xs leading-relaxed text-muted-foreground list-disc">
                  {c.thoughtSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {c.tools.map((tool) => (
                <div
                  key={tool.id}
                  className="flex items-center justify-between gap-3 rounded-(--ok-radius-control) bg-card px-3.5 py-2.5 shadow-sm"
                >
                  <span className="flex min-w-0 items-center gap-2.5 text-xs font-medium">
                    <Icon
                      icon={TerminalIcon}
                      size={14}
                      className="shrink-0 text-muted-foreground"
                    />
                    <span className="truncate">{tool.label}</span>
                  </span>
                  <Badge variant={tool.tone} className="shrink-0">
                    {tool.badge}
                  </Badge>
                </div>
              ))}
            </div>

            <p className="text-sm leading-7 text-foreground/90">{c.replyLead}</p>

            <Card size="sm" className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                <span className="flex items-center gap-2 text-xs font-semibold" dir="ltr">
                  <Icon icon={FileCodeIcon} size={15} className="text-muted-foreground" />
                  <span>{c.diffTitle}</span>
                </span>
                <div className="flex items-center gap-2">
                  <Button type="button" size="xs" variant="ghost" onClick={() => toast(c.copied)}>
                    <Icon icon={CopyIcon} size={13} />
                    <span>{c.copy}</span>
                  </Button>
                  <ConfirmButton
                    size="xs"
                    label={c.apply}
                    prompt={c.applyPrompt}
                    confirmLabel={c.applyConfirm}
                    pendingLabel={c.applyPending}
                    doneLabel={c.applyDone}
                    onConfirm={async () => {
                      await wait(500);
                      toast.success(c.appliedToast);
                    }}
                  />
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-1 font-mono text-xs" dir="ltr">
                <pre className="m-0 overflow-x-auto rounded-(--ok-radius-control-sm) bg-destructive/10 px-3 py-1.5 text-destructive">
                  <code>- &lt;CardFooter className=&quot;border-t bg-background&quot;&gt;</code>
                </pre>
                <pre className="m-0 overflow-x-auto rounded-(--ok-radius-control-sm) bg-(--success)/12 px-3 py-1.5 text-(--success)">
                  <code>
                    + &lt;CardFooter className=&quot;bg-(--ok-fill-1) shadow-none&quot;&gt;
                  </code>
                </pre>
              </CardContent>
            </Card>

            {extraTurns.map((turn) =>
              turn.role === "user" ? (
                <div key={turn.id} className="flex justify-end">
                  <div className="max-w-xl rounded-(--ok-radius-surface) bg-primary px-4 py-2.5 text-sm text-primary-foreground shadow-sm">
                    {turn.text}
                  </div>
                </div>
              ) : (
                <div
                  key={turn.id}
                  className="flex items-start gap-2.5 rounded-(--ok-radius-surface) bg-(--ok-fill-1) px-4 py-3 text-sm leading-relaxed"
                >
                  <Icon
                    icon={CheckCircleIcon}
                    size={16}
                    className="mt-0.5 shrink-0 text-(--success)"
                  />
                  <p>{turn.text}</p>
                </div>
              ),
            )}

            <div className="flex flex-wrap gap-2">
              {c.suggestions.map((item) => (
                <Button
                  key={item}
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => submitPrompt(item)}
                >
                  {item}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleFormSubmit} className="px-4 pb-4 @2xl:px-6 @2xl:pb-6">
          <div className="flex flex-col gap-2.5 rounded-(--ok-radius-surface) bg-card p-3 shadow-md">
            <Textarea
              fullWidth
              rows={2}
              value={prompt}
              onValueChange={setPrompt}
              aria-label={c.promptLabel}
              placeholder={c.promptPlaceholder}
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" size="icon-sm" aria-label={c.attach}>
                  <Icon icon={AttachmentIcon} size={16} />
                </Button>
                <span className="hidden items-center gap-1 text-xs text-muted-foreground @lg:inline-flex">
                  <Kbd keys="mod+enter" size="sm" />
                </span>
              </div>
              <Button type="submit" disabled={!prompt.trim()}>
                <Icon icon={SendIcon} size={15} />
                <span>{c.send}</span>
              </Button>
            </div>
          </div>
        </form>
      </div>

      <aside className="hidden flex-col gap-4 bg-(--ok-fill-1)/65 p-4 @6xl:flex">
        <Card size="sm">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle as="h3" className="text-sm">
                {c.planTitle}
              </CardTitle>
              <Badge variant="secondary" className="tabular-nums">
                {completedPlan}/{c.planItems.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Meter
              aria-label={c.planTitle}
              value={Math.round((completedPlan / c.planItems.length) * 100)}
              tone={completedPlan === c.planItems.length ? "success" : "default"}
              size="sm"
            />
            <div className="flex flex-col gap-2.5">
              {c.planItems.map((item) => {
                const checked = Boolean(planDone[item.id]);
                return (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(v) =>
                        setPlanDone((prev) => ({ ...prev, [item.id]: Boolean(v) }))
                      }
                    />
                    <span className={cn(checked && "text-muted-foreground line-through")}>
                      {item.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </aside>

      <Toaster toaster={toast} />
    </div>
  );
}

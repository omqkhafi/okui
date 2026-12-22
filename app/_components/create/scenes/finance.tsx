// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Avatar } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Field, FieldLabel } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Meter } from "@/components/okui/meter";
import { Segmented } from "@/components/okui/segmented";
import { SlideButton } from "@/components/okui/slide-button";
import { Switch } from "@/components/okui/switch";
import { Toaster, useToaster } from "@/components/okui/toast";
import { ArrowDownIcon } from "@/lib/okui/icons/arrow-down";
import { ArrowUpIcon } from "@/lib/okui/icons/arrow-up";
import { BagIcon } from "@/lib/okui/icons/bag";
import { EyeIcon } from "@/lib/okui/icons/eye";
import { EyeOffIcon } from "@/lib/okui/icons/eye-off";
import { cn } from "@/lib/utils";

import type { Content } from "../../../_lib/create-content";
import { fillText } from "../../../_lib/create-content";

type C = Content["finance"];
type Tx = {
  id: string;
  name: string;
  category: string;
  date: string;
  amount: string;
  dir: "in" | "out";
};

function fmtUsd(raw: string, lang: "en" | "ar") {
  const num = Number(raw.replace(/[^0-9.]/g, "")) || 0;
  return new Intl.NumberFormat(lang === "ar" ? "ar-SA-u-nu-latn" : "en-US", {
    style: "currency",
    currency: "USD",
  }).format(num);
}

/** Finance scene: interactive virtual card deck with live freeze & reveal, tactile slide-to-send transfer, and live ledger. */
export default function FinanceScene({ c, lang }: { c: C; lang: "en" | "ar" }) {
  const toast = useToaster();
  const [cardId, setCardId] = useState(c.cards[0]?.id ?? "ops");
  const [revealed, setRevealed] = useState(false);
  const [frozen, setFrozen] = useState<Record<string, boolean>>({});
  const [recipientId, setRecipientId] = useState(c.recipients[0]?.id ?? "r1");
  const [amount, setAmount] = useState("1000");
  const [memo, setMemo] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [ledger, setLedger] = useState<Tx[]>(() => [...c.transactions]);

  const card = c.cards.find((item) => item.id === cardId) ?? c.cards[0]!;
  const isFrozen = Boolean(frozen[card.id]);
  const spendPct = Math.round((card.spent / card.limit) * 100);
  const recipient = c.recipients.find((r) => r.id === recipientId) ?? c.recipients[0]!;
  const formattedAmount = fmtUsd(amount, lang);

  const trimmed = query.trim().toLowerCase();
  const visibleLedger = ledger.filter((tx) => {
    if (filter !== "all" && tx.dir !== filter) return false;
    if (!trimmed) return true;
    return tx.name.toLowerCase().includes(trimmed) || tx.category.toLowerCase().includes(trimmed);
  });

  function sendTransfer() {
    const num = Number(amount.replace(/[^0-9.]/g, "")) || 0;
    if (num <= 0) return;
    const entry: Tx = {
      id: `tx-${Date.now()}`,
      name: recipient.name,
      category: memo.trim() || recipient.role,
      date: ledger[0]?.date ?? "Today",
      amount: `-${formattedAmount}`,
      dir: "out",
    };
    setLedger((prev) => [entry, ...prev]);
    setMemo("");
    toast.success(fillText(c.sentToast, { amount: formattedAmount, name: recipient.name }));
  }

  return (
    <div className="relative flex flex-col gap-6 bg-background p-4 text-foreground @2xl:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{c.balanceLabel}</p>
          <div className="mt-1 flex flex-wrap items-baseline gap-3">
            <h2 className="text-3xl font-bold tracking-tight tabular-nums" dir="ltr">
              {c.balanceValue}
            </h2>
            <Badge variant="success">{c.balanceDelta}</Badge>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">{c.subtitle}</p>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 @4xl:grid-cols-12">
        <Card className="@4xl:col-span-5">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle as="h3">{c.cardsTitle}</CardTitle>
              <Badge variant={isFrozen ? "warning" : "success"}>
                {isFrozen ? c.frozenBadge : c.activeBadge}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-5">
            <Segmented
              size="sm"
              aria-label={c.cardsTitle}
              value={cardId}
              onValueChange={(next) => {
                if (next) {
                  setCardId(next);
                  setRevealed(false);
                }
              }}
              options={c.cards.map((item) => ({ value: item.id, label: item.name }))}
            />

            <div
              className={cn(
                "relative overflow-hidden rounded-(--ok-radius-surface) bg-primary p-5 text-primary-foreground shadow-md transition-all duration-300",
                isFrozen && "opacity-55 saturate-0",
              )}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -end-12 size-44 rounded-full bg-primary-foreground/14 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-15"
                style={{
                  backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)",
                  backgroundSize: "16px 16px",
                }}
              />

              <div className="relative flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wide opacity-85">
                  {c.brand} · {card.name}
                </span>
                <span className="flex items-center -space-x-1.5" aria-hidden="true">
                  <span className="size-5 rounded-full bg-primary-foreground/80" />
                  <span className="size-5 rounded-full bg-primary-foreground/40" />
                </span>
              </div>

              <p
                className="relative mt-7 font-mono text-base font-medium tracking-widest tabular-nums"
                dir="ltr"
              >
                {revealed ? card.full : card.masked}
              </p>

              <div className="relative mt-6 flex items-end justify-between text-xs opacity-90">
                <span className="font-medium">{card.holder}</span>
                <span className="font-mono tabular-nums" dir="ltr">
                  {card.expiry}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">{c.spendLabel}</span>
                <span className="font-semibold tabular-nums" dir="ltr">
                  ${card.spent.toLocaleString()} / ${card.limit.toLocaleString()}
                </span>
              </div>
              <Meter
                aria-label={c.spendLabel}
                value={spendPct}
                tone={spendPct > 75 ? "warning" : "default"}
                size="sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-(--ok-radius-control) bg-(--ok-fill-1) px-3.5 py-2.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setRevealed((r) => !r)}
              >
                <Icon icon={revealed ? EyeOffIcon : EyeIcon} size={15} />
                <span>{revealed ? c.hide : c.reveal}</span>
              </Button>

              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium">
                <span>{c.freezeLabel}</span>
                <Switch
                  aria-label={c.freezeLabel}
                  checked={isFrozen}
                  onCheckedChange={(checked) =>
                    setFrozen((prev) => ({ ...prev, [card.id]: checked }))
                  }
                />
              </label>
            </div>
          </CardContent>
        </Card>

        <Card className="@4xl:col-span-7">
          <CardHeader>
            <CardTitle as="h3">{c.transferTitle}</CardTitle>
            <CardDescription>{c.transferNote}</CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted-foreground">{c.recipientLabel}</span>
              <div className="grid grid-cols-2 gap-2 @lg:grid-cols-4">
                {c.recipients.map((item) => {
                  const active = item.id === recipientId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRecipientId(item.id)}
                      aria-pressed={active}
                      className={cn(
                        "flex items-center gap-2.5 rounded-(--ok-radius-control) p-2.5 text-start transition-all",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "bg-(--ok-fill-1) hover:bg-(--ok-fill-2)",
                      )}
                    >
                      <Avatar name={item.name} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">{item.name}</p>
                        <p
                          className={cn(
                            "truncate text-[11px]",
                            active ? "opacity-75" : "text-muted-foreground",
                          )}
                        >
                          {item.role}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 @md:grid-cols-2">
              <Field name="amount">
                <FieldLabel>{c.amountLabel}</FieldLabel>
                <Input fullWidth inputMode="decimal" value={amount} onValueChange={setAmount} />
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {c.presets.map((preset) => (
                    <Button
                      key={preset}
                      type="button"
                      size="xs"
                      variant={amount === preset ? "default" : "secondary"}
                      onClick={() => setAmount(preset)}
                      className="tabular-nums"
                    >
                      <span dir="ltr">${preset}</span>
                    </Button>
                  ))}
                </div>
              </Field>

              <Field name="memo">
                <FieldLabel>{c.memoLabel}</FieldLabel>
                <Input
                  fullWidth
                  placeholder={c.memoPlaceholder}
                  value={memo}
                  onValueChange={setMemo}
                />
              </Field>
            </div>

            <SlideButton
              label={fillText(c.slideLabel, { amount: formattedAmount })}
              successText={c.slideSuccess}
              onConfirm={sendTransfer}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
            <div className="flex items-center gap-2">
              <Icon icon={BagIcon} size={15} className="text-muted-foreground" />
              <CardTitle as="h3">{c.ledgerTitle}</CardTitle>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                type="search"
                aria-label={c.search}
                placeholder={c.search}
                value={query}
                onValueChange={setQuery}
                className="w-full @sm:w-52"
              />
              <Segmented
                size="sm"
                aria-label={c.ledgerTitle}
                value={filter}
                onValueChange={(next) => next && setFilter(next)}
                options={[
                  { value: "all", label: c.filters.all },
                  { value: "in", label: c.filters.in },
                  { value: "out", label: c.filters.out },
                ]}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-1">
          {visibleLedger.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between gap-3 rounded-(--ok-radius-control) px-2.5 py-2.5 transition-colors hover:bg-(--ok-fill-1)"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-(--ok-radius-control)",
                    tx.dir === "in"
                      ? "bg-(--success)/12 text-(--success)"
                      : "bg-(--ok-fill-1) text-muted-foreground",
                  )}
                >
                  <Icon icon={tx.dir === "in" ? ArrowDownIcon : ArrowUpIcon} size={15} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{tx.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {tx.category} · {tx.date}
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  "shrink-0 text-sm font-semibold tabular-nums",
                  tx.dir === "in" ? "text-(--success)" : "text-foreground",
                )}
                dir="ltr"
              >
                {tx.amount}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Toaster toaster={toast} />
    </div>
  );
}

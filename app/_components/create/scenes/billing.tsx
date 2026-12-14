// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Checkbox } from "@/components/okui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { Radio, RadioItem } from "@/components/okui/radio";
import { Segmented } from "@/components/okui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Separator } from "@/components/okui/separator";
import { Toaster, useToaster } from "@/components/okui/toast";
import { ShieldCheckIcon } from "@/lib/okui/icons/shield-check";

import type { Content } from "../../../_lib/create-content";
import { fillText } from "../../../_lib/create-content";

type C = Content["billing"];

const money = (value: number, lang: "en" | "ar") => {
  const text = value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return lang === "ar" ? `${text}$` : `$${text}`;
};

/** A checkout: a plan chosen from cards, a payment form that is checked when sent, and a summary that follows the choices. */
export default function BillingScene({ c, lang }: { c: C; lang: "en" | "ar" }) {
  const toast = useToaster();
  const [cycle, setCycle] = useState("yearly");
  const [plan, setPlan] = useState("team");
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState(false);
  const [bad, setBad] = useState(false);

  const chosen = c.plans.find((item) => item.id === plan) ?? c.plans[0]!;
  const price = cycle === "monthly" ? chosen.monthly : chosen.yearly;
  const subtotal = cycle === "monthly" ? price : price * 12;
  const discount = applied ? subtotal * 0.1 : 0;
  const tax = (subtotal - discount) * 0.15;
  const total = subtotal - discount + tax;

  return (
    <div className="flex min-h-[46rem] flex-col gap-6 bg-background p-4 text-foreground @2xl:p-8">
      <header className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold">{c.title}</h2>
        <p className="text-sm text-muted-foreground">{c.note}</p>
      </header>

      <form
        className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_22rem] @4xl:items-start"
        onSubmit={(event) => {
          event.preventDefault();
          toast(c.paid, { description: c.paidText });
        }}
      >
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle as="h3">{c.cycle}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Segmented
                  aria-label={c.cycle}
                  value={cycle}
                  onValueChange={(next) => next && setCycle(next)}
                  options={[
                    { value: "monthly", label: c.cycles.monthly },
                    { value: "yearly", label: c.cycles.yearly },
                  ]}
                />
                <Badge variant="success">{c.save}</Badge>
              </div>
              <Radio
                aria-label={c.title}
                value={plan}
                onValueChange={(next) => setPlan(String(next))}
                className="@2xl:grid-cols-3"
              >
                {c.plans.map((item) => (
                  <Field
                    key={item.id}
                    orientation="horizontal"
                    className="relative rounded-(--ok-radius-surface) border border-border p-4 has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:ring-1 has-data-checked:ring-primary"
                  >
                    <RadioItem value={item.id} />
                    <FieldContent>
                      <FieldLabel className="after:absolute after:inset-0">{item.title}</FieldLabel>
                      <FieldDescription>{item.text}</FieldDescription>
                      <span className="mt-1 text-sm font-medium tabular-nums">
                        {money(cycle === "monthly" ? item.monthly : item.yearly, lang)} {c.perMonth}
                      </span>
                    </FieldContent>
                  </Field>
                ))}
              </Radio>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h3">{c.payment}</CardTitle>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field name="holder">
                  <FieldLabel>{c.holder}</FieldLabel>
                  <Input fullWidth required autoComplete="cc-name" defaultValue={c.holderValue} />
                  <FieldError />
                </Field>
                <Field name="number">
                  <FieldLabel>{c.number}</FieldLabel>
                  <Input
                    fullWidth
                    required
                    dir="ltr"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    minLength={15}
                    maxLength={19}
                    placeholder={c.numberPlaceholder}
                  />
                  <FieldError match="valueMissing">{c.numberError}</FieldError>
                  <FieldError match="tooShort">{c.numberError}</FieldError>
                </Field>
                <FieldGroup className="grid grid-cols-2 gap-4">
                  <Field name="expiry">
                    <FieldLabel>{c.expiry}</FieldLabel>
                    <Input
                      fullWidth
                      required
                      dir="ltr"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder={c.expiryPlaceholder}
                    />
                    <FieldError />
                  </Field>
                  <Field name="cvc">
                    <FieldLabel>{c.cvc}</FieldLabel>
                    <Input
                      fullWidth
                      required
                      dir="ltr"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      minLength={3}
                      maxLength={4}
                    />
                    <FieldError />
                  </Field>
                </FieldGroup>
                <Field name="country">
                  <FieldLabel>{c.country}</FieldLabel>
                  <Select fullWidth defaultValue="sa">
                    <SelectTrigger />
                    <SelectContent>
                      <SelectItem value="sa">{c.countries.sa}</SelectItem>
                      <SelectItem value="ae">{c.countries.ae}</SelectItem>
                      <SelectItem value="eg">{c.countries.eg}</SelectItem>
                      <SelectItem value="us">{c.countries.us}</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>
        </div>

        <Card className="@4xl:sticky @4xl:top-20">
          <CardHeader>
            <CardTitle as="h3">{c.summary}</CardTitle>
            <CardDescription>
              {fillText(c.plan, {
                plan: chosen.title,
                cycle: c.cycles[cycle as "monthly" | "yearly"],
              })}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm">
            <Field name="promo" invalid={bad ? true : undefined}>
              <FieldLabel>{c.promo}</FieldLabel>
              <div className="flex gap-2">
                <Input
                  fullWidth
                  dir="ltr"
                  value={code}
                  placeholder={c.promoPlaceholder}
                  onValueChange={(value) => {
                    setCode(value);
                    setBad(false);
                    setApplied(false);
                  }}
                />
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!code.trim()}
                  onClick={() => {
                    const ok = code.trim().toUpperCase() === "SPRING10";
                    setApplied(ok);
                    setBad(!ok);
                  }}
                >
                  {c.apply}
                </Button>
              </div>
              {bad ? <FieldError match>{c.invalid}</FieldError> : null}
              {applied ? <FieldDescription>{c.applied}</FieldDescription> : null}
            </Field>
            <Separator />
            <dl className="flex flex-col gap-2 tabular-nums">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">{c.subtotal}</dt>
                <dd dir="ltr">{money(subtotal, lang)}</dd>
              </div>
              {applied ? (
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">{c.discount}</dt>
                  <dd dir="ltr">−{money(discount, lang)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">{c.tax}</dt>
                <dd dir="ltr">{money(tax, lang)}</dd>
              </div>
              <Separator />
              <div className="flex justify-between gap-2 text-base font-semibold">
                <dt>{c.total}</dt>
                <dd dir="ltr">{money(total, lang)}</dd>
              </div>
            </dl>
            <Label className="items-start">
              <Checkbox required name="terms" />
              {c.terms}
            </Label>
            <Button type="submit" size="lg" className="w-full">
              {fillText(c.pay, { amount: money(total, lang) })}
            </Button>
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Icon icon={ShieldCheckIcon} className="size-4 shrink-0" />
              {c.secure}
            </p>
          </CardContent>
        </Card>
      </form>
      <Toaster toaster={toast} />
    </div>
  );
}

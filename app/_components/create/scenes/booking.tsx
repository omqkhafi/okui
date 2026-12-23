// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Avatar } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Calendar } from "@/components/okui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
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
import { Segmented } from "@/components/okui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Switch } from "@/components/okui/switch";
import { Textarea } from "@/components/okui/textarea";
import { Toaster, useToaster } from "@/components/okui/toast";
import { CalendarIcon } from "@/lib/okui/icons/calendar";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { StarIcon } from "@/lib/okui/icons/star";
import { cn } from "@/lib/utils";

import type { Content } from "../../../_lib/create-content";
import { fillText } from "../../../_lib/create-content";

type C = Content["booking"];

/** Booking scene: studio concierge with live Gregorian/Hijri Calendar, time slots, and guest form. */
export default function BookingScene({ c, lang }: { c: C; lang: "en" | "ar" }) {
  const toast = useToaster();
  const [categoryId, setCategoryId] = useState(c.categories[0]?.id ?? "critique");
  const [calendarSystem, setCalendarSystem] = useState<"gregorian" | "hijri">("gregorian");
  const [date, setDate] = useState<string>("2026-12-24");
  const [slot, setSlot] = useState<string>(c.slots[1] ?? "11:00");
  const [name, setName] = useState(c.namePlaceholder);
  const [email, setEmail] = useState(c.emailPlaceholder);
  const [team, setTeam] = useState("small");
  const [notes, setNotes] = useState("");

  const category = c.categories.find((cat) => cat.id === categoryId) ?? c.categories[0]!;

  function onConfirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.checkValidity()) {
      event.currentTarget.reportValidity();
      return;
    }
    toast.success(c.confirmedTitle, {
      description: fillText(c.confirmedText, {
        session: category.label,
        date,
        time: slot,
      }),
    });
  }

  return (
    <div className="relative bg-background p-4 text-foreground @2xl:p-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="ok-text text-xl font-semibold tracking-tight">{c.title}</h2>
            <p className="text-sm text-muted-foreground">{c.subtitle}</p>
          </div>
          <Segmented
            size="sm"
            aria-label={c.title}
            value={categoryId}
            onValueChange={(next) => next && setCategoryId(next)}
            options={c.categories.map((cat) => ({ value: cat.id, label: cat.label }))}
          />
        </header>

        <Card size="sm" className="bg-(--ok-fill-1) shadow-none">
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <Avatar name={c.host.name} size="lg" />
              <div className="flex flex-col gap-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">{c.host.name}</span>
                  <Badge variant="success">{c.host.badge}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{c.host.role}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-(--ok-radius-control) bg-card px-2.5 py-1.5 font-semibold shadow-sm tabular-nums">
                <Icon icon={StarIcon} size={13} className="text-(--warning)" />
                <span>{c.host.rating}</span>
                <span className="font-normal text-muted-foreground">({c.host.sessions})</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-(--ok-radius-control) bg-card px-2.5 py-1.5 font-medium shadow-sm tabular-nums">
                <Icon icon={ClockIcon} size={13} className="text-muted-foreground" />
                <span>{category.duration}</span>
              </span>
              <span
                className="rounded-(--ok-radius-control) bg-primary px-3 py-1.5 font-semibold text-primary-foreground tabular-nums"
                dir="ltr"
              >
                {category.price}
              </span>
            </div>
          </CardContent>
        </Card>

        <form
          noValidate
          onSubmit={onConfirm}
          className="grid grid-cols-1 items-start gap-6 @4xl:grid-cols-12"
        >
          <div className="flex flex-col gap-5 @4xl:col-span-6">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon icon={CalendarIcon} size={16} className="text-muted-foreground" />
                    <CardTitle as="h3">{c.calendarTitle}</CardTitle>
                  </div>
                  <Segmented
                    size="sm"
                    aria-label={c.calendarSystemLabel}
                    value={calendarSystem}
                    onValueChange={(next) =>
                      next && setCalendarSystem(next === "hijri" ? "hijri" : "gregorian")
                    }
                    options={[
                      { value: "gregorian", label: c.systems.gregorian },
                      { value: "hijri", label: c.systems.hijri },
                    ]}
                  />
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-5">
                <Calendar
                  bare
                  calendar={calendarSystem}
                  locale={lang === "ar" ? "ar-SA" : "en-US"}
                  value={date}
                  onValueChange={(next) => {
                    if (typeof next === "string") setDate(next);
                  }}
                />

                <div className="flex flex-col gap-2.5">
                  <p className="text-xs font-medium text-muted-foreground">{c.slotsTitle}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {c.slots.map((time) => {
                      const active = time === slot;
                      return (
                        <Button
                          key={time}
                          type="button"
                          size="sm"
                          variant={active ? "default" : "secondary"}
                          onClick={() => setSlot(time)}
                          className={cn("tabular-nums", active && "shadow-sm")}
                        >
                          <span dir="ltr">{time}</span>
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="@4xl:col-span-6">
            <CardHeader>
              <CardTitle as="h3">{c.detailsTitle}</CardTitle>
              <CardDescription>{c.detailsNote}</CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-5">
              <FieldGroup>
                <div className="grid grid-cols-1 gap-4 @md:grid-cols-2">
                  <Field name="guestName">
                    <FieldLabel>{c.nameLabel}</FieldLabel>
                    <Input fullWidth required value={name} onValueChange={setName} />
                    <FieldError />
                  </Field>
                  <Field name="guestEmail">
                    <FieldLabel>{c.emailLabel}</FieldLabel>
                    <Input type="email" fullWidth required value={email} onValueChange={setEmail} />
                    <FieldError match="typeMismatch">{c.emailError}</FieldError>
                    <FieldError match="valueMissing">{c.emailError}</FieldError>
                  </Field>
                </div>

                <Field name="teamSize">
                  <FieldLabel>{c.teamLabel}</FieldLabel>
                  <Select value={team} onValueChange={(next) => setTeam(String(next))}>
                    <SelectTrigger />
                    <SelectContent>
                      {c.teamSizes.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field name="notes">
                  <FieldLabel>{c.notesLabel}</FieldLabel>
                  <Textarea
                    fullWidth
                    rows={2}
                    placeholder={c.notesPlaceholder}
                    value={notes}
                    onValueChange={setNotes}
                  />
                </Field>

                <div className="flex flex-col gap-2">
                  <Field
                    name="reminders"
                    orientation="horizontal"
                    className="items-center justify-between gap-3 rounded-(--ok-radius-control) bg-(--ok-fill-1) px-3.5 py-3"
                  >
                    <FieldContent>
                      <FieldLabel>{c.remindersLabel}</FieldLabel>
                      <FieldDescription>{c.smsHint}</FieldDescription>
                    </FieldContent>
                    <Switch defaultChecked />
                  </Field>

                  <Field
                    name="recording"
                    orientation="horizontal"
                    className="items-center justify-between gap-3 rounded-(--ok-radius-control) bg-(--ok-fill-1) px-3.5 py-3"
                  >
                    <FieldContent>
                      <FieldLabel>{c.recordLabel}</FieldLabel>
                      <FieldDescription>{c.recordHint}</FieldDescription>
                    </FieldContent>
                    <Switch />
                  </Field>
                </div>
              </FieldGroup>

              <dl className="flex flex-col gap-2 rounded-(--ok-radius-surface) bg-(--ok-fill-1) p-4 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">{c.summarySession}</dt>
                  <dd className="font-semibold">{category.label}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">{c.summaryDate}</dt>
                  <dd className="font-semibold tabular-nums" dir="ltr">
                    {date}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">{c.summaryTime}</dt>
                  <dd className="font-semibold tabular-nums" dir="ltr">
                    {slot}
                  </dd>
                </div>
                <div className="mt-1 flex justify-between gap-2 pt-2 text-sm font-bold">
                  <dt>{c.summaryTotal}</dt>
                  <dd className="tabular-nums" dir="ltr">
                    {category.price}
                  </dd>
                </div>
              </dl>
            </CardContent>

            <CardFooter>
              <Button type="submit" size="lg" className="w-full gap-2">
                <Icon icon={CheckIcon} size={16} />
                <span>{c.confirm}</span>
              </Button>
            </CardFooter>
          </Card>
        </form>
      </div>

      <Toaster toaster={toast} />
    </div>
  );
}

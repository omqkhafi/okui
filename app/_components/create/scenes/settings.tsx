// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Avatar } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { ConfirmButton } from "@/components/okui/confirm-button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { Switch } from "@/components/okui/switch";
import { Textarea } from "@/components/okui/textarea";
import { Toaster, useToaster } from "@/components/okui/toast";

import type { Content } from "../../../_lib/create-content";

type C = Content["settings"];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A settings page: its own sections in a list, a profile form, switches that are on, off and disabled, and a destructive action. */
export default function SettingsScene({ c, lang }: { c: C; lang: "en" | "ar" }) {
  const toast = useToaster();
  const p = c.profile;
  const n = c.notifications;
  const [bio, setBio] = useState(p.values.bio);

  return (
    <div className="flex min-h-[46rem] flex-col gap-6 bg-background p-4 text-foreground @2xl:p-8">
      <header className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold">{c.title}</h2>
        <p className="text-sm text-muted-foreground">{c.note}</p>
      </header>

      <div className="grid gap-6 @3xl:grid-cols-[12rem_minmax(0,1fr)] @3xl:items-start">
        <nav aria-label={c.title} className="flex gap-1 overflow-x-auto @3xl:flex-col">
          {c.nav.map((label, index) => (
            <Button
              key={label}
              variant={index === 0 ? "secondary" : "ghost"}
              className="shrink-0 justify-start"
              aria-current={index === 0 ? "page" : undefined}
            >
              {label}
            </Button>
          ))}
        </nav>

        <div className="flex max-w-2xl min-w-0 flex-col gap-6">
          <Card>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                toast(p.saved, { description: p.savedText });
              }}
            >
              <CardHeader>
                <CardTitle as="h3">{p.title}</CardTitle>
                <CardDescription>{p.note}</CardDescription>
              </CardHeader>
              <CardContent className="py-(--ok-card-spacing)">
                <FieldGroup>
                  <div className="flex items-center gap-4">
                    <Avatar name={p.values.name} size="lg" />
                    <Button type="button" variant="secondary" size="sm">
                      {p.photo}
                    </Button>
                  </div>
                  <Field name="name">
                    <FieldLabel>{p.name}</FieldLabel>
                    <Input fullWidth required autoComplete="name" defaultValue={p.values.name} />
                    <FieldError />
                  </Field>
                  <Field name="email">
                    <FieldLabel>{p.email}</FieldLabel>
                    <Input
                      fullWidth
                      required
                      type="email"
                      autoComplete="email"
                      dir="ltr"
                      defaultValue={p.values.email}
                    />
                    <FieldDescription>{p.emailHint}</FieldDescription>
                    <FieldError match="typeMismatch">{p.emailError}</FieldError>
                  </Field>
                  <Field name="username" disabled>
                    <FieldLabel>{p.username}</FieldLabel>
                    <Input fullWidth dir="ltr" defaultValue={p.values.username} />
                    <FieldDescription>{p.usernameHint}</FieldDescription>
                  </Field>
                  <Field name="bio">
                    <FieldLabel>{p.bio}</FieldLabel>
                    <Textarea
                      fullWidth
                      rows={3}
                      maxLength={160}
                      value={bio}
                      onValueChange={setBio}
                      placeholder={p.bioPlaceholder}
                    />
                    <FieldDescription>
                      <span className="tabular-nums">{bio.length} / 160</span>
                    </FieldDescription>
                  </Field>
                  <Field orientation="responsive" name="language">
                    <FieldContent>
                      <FieldLabel>{p.language}</FieldLabel>
                    </FieldContent>
                    <Select defaultValue={lang}>
                      <SelectTrigger />
                      <SelectContent>
                        <SelectItem value="en">{c.languages.en}</SelectItem>
                        <SelectItem value="ar">{c.languages.ar}</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>
              </CardContent>
              <CardFooter className="gap-2">
                <Button type="submit">{p.save}</Button>
                <Button type="reset" variant="ghost">
                  {p.cancel}
                </Button>
              </CardFooter>
            </form>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h3">{n.title}</CardTitle>
              <CardDescription>{n.note}</CardDescription>
            </CardHeader>
            <CardContent className="py-(--ok-card-spacing)">
              <FieldGroup className="gap-5">
                {n.rows.map((row) => (
                  <Field
                    key={row.id}
                    orientation="horizontal"
                    name={row.id}
                    disabled={row.disabled}
                  >
                    <Switch defaultChecked={row.on} />
                    <FieldContent>
                      <FieldLabel>{row.title}</FieldLabel>
                      <FieldDescription>{row.text}</FieldDescription>
                    </FieldContent>
                  </Field>
                ))}
                <FieldSeparator />
                <Field orientation="responsive" name="digest">
                  <FieldContent>
                    <FieldLabel>{n.digest}</FieldLabel>
                    <FieldDescription>{n.digestText}</FieldDescription>
                  </FieldContent>
                  <Select defaultValue="daily">
                    <SelectTrigger />
                    <SelectContent>
                      <SelectItem value="never">{n.digestOptions.never}</SelectItem>
                      <SelectItem value="daily">{n.digestOptions.daily}</SelectItem>
                      <SelectItem value="weekly">{n.digestOptions.weekly}</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h3">{c.danger.title}</CardTitle>
              <CardDescription>{c.danger.text}</CardDescription>
            </CardHeader>
            <CardContent>
              <ConfirmButton
                variant="destructive"
                label={c.danger.label}
                prompt={c.danger.prompt}
                confirmLabel={c.danger.confirm}
                pendingLabel={c.danger.pending}
                doneLabel={c.danger.done}
                onConfirm={() => wait(1200)}
              />
            </CardContent>
          </Card>
        </div>
      </div>
      <Toaster toaster={toast} />
    </div>
  );
}

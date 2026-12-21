// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { PasswordField } from "@/components/okui/password-field";
import { Separator } from "@/components/okui/separator";
import { Toaster, useToaster } from "@/components/okui/toast";

import { GithubMark, GoogleMark } from "../../brand-marks";
import type { Content } from "../../../_lib/create-content";

type C = Content["signin"];

/** A sign-in screen: a form beside a quote, that checks its fields when it is sent and says what is wrong. */
export default function SignInScene({ c }: { c: C }) {
  const toast = useToaster();
  const [pending, setPending] = useState(false);

  return (
    <div className="grid min-h-[46rem] bg-background text-foreground @3xl:grid-cols-2">
      <div className="flex flex-col gap-8 p-6 @2xl:p-10">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span className="size-6 rounded-(--ok-radius-control) bg-primary" aria-hidden="true" />
          {c.brand}
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-semibold">{c.title}</h2>
            <p className="text-sm text-muted-foreground">{c.note}</p>
          </div>
          <form
            noValidate
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!event.currentTarget.checkValidity()) return;
              setPending(true);
              setTimeout(() => {
                setPending(false);
                toast(c.welcome, { description: c.welcomeText });
              }, 900);
            }}
          >
            <Field name="email">
              <FieldLabel>{c.email}</FieldLabel>
              <Input
                fullWidth
                required
                type="email"
                dir="ltr"
                autoComplete="email"
                placeholder={c.emailPlaceholder}
              />
              <FieldError match="valueMissing">{c.errors.emailRequired}</FieldError>
              <FieldError match="typeMismatch">{c.errors.emailInvalid}</FieldError>
            </Field>
            <Field name="password">
              <div className="flex items-center justify-between gap-2">
                <FieldLabel>{c.password}</FieldLabel>
                <Button variant="link" size="xs" type="button">
                  {c.forgot}
                </Button>
              </div>
              <PasswordField fullWidth required purpose="login" autoComplete="current-password" />
              <FieldError match="valueMissing">{c.errors.passwordRequired}</FieldError>
            </Field>
            <Label>
              <Checkbox name="remember" defaultChecked />
              {c.remember}
            </Label>
            <Button type="submit" state={pending ? "loading" : undefined} className="w-full">
              {c.submit}
            </Button>
          </form>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <Separator className="flex-1" />
            {c.or}
            <Separator className="flex-1" />
          </div>
          <div className="grid gap-2 @md:grid-cols-2">
            <Button variant="secondary">
              <Icon>
                <GithubMark />
              </Icon>
              GitHub
            </Button>
            <Button variant="secondary">
              <Icon>
                <GoogleMark />
              </Icon>
              Google
            </Button>
          </div>
          <p className="text-center text-sm text-muted-foreground">
            {c.footer}{" "}
            <Button variant="link" size="xs" className="px-0">
              {c.signup}
            </Button>
          </p>
        </div>
      </div>
      <div className="hidden flex-col justify-end bg-muted p-10 @3xl:flex">
        <figure className="flex max-w-md flex-col gap-4">
          <blockquote className="text-lg leading-relaxed">{c.quote}</blockquote>
          <figcaption className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{c.author}</span>
            <br />
            {c.role}
          </figcaption>
        </figure>
      </div>
      <Toaster toaster={toast} />
    </div>
  );
}

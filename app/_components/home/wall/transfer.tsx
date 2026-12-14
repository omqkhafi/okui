// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Avatar } from "@/components/okui/avatar";
import { Beam } from "@/components/okui/beam";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { NumberInput } from "@/components/okui/number-input";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { SlideButton } from "@/components/okui/slide-button";

import { wait, type SceneProps } from "./scene";

const COPY = {
  en: {
    title: "Send money",
    description: "Arrives in seconds, with no fees.",
    to: "To",
    amount: "Amount",
    currency: "SAR",
    slide: "Slide to send",
    sent: "Sent",
    people: ["Sara Ali", "Omar Said", "Huda Nasser"],
  },
  ar: {
    title: "تحويل مبلغ",
    description: "يصل خلال ثوانٍ، وبلا رسوم.",
    to: "إلى",
    amount: "المبلغ",
    currency: "ر.س",
    slide: "اسحب للإرسال",
    sent: "أُرسل",
    people: ["سارة علي", "عمر سعيد", "هدى ناصر"],
  },
} as const;

export function TransferScene({ lang }: SceneProps) {
  const t = COPY[lang];
  const [sent, setSent] = useState(0);
  const send = async () => {
    await wait(1100);
    setSent((count) => count + 1);
  };
  return (
    <Card>
      {sent > 0 ? <Beam key={sent} once tone="success" /> : null}
      <CardHeader>
        <CardTitle>{t.title}</CardTitle>
        <CardDescription>{t.description}</CardDescription>
      </CardHeader>
      <CardContent className="scene-people flex flex-col gap-3">
        <Segmented size="lg" fullWidth aria-label={t.to} defaultValue="0">
          {t.people.map((name, at) => (
            <SegmentedItem key={name} value={String(at)}>
              <Avatar size="sm" name={name} aria-hidden="true" />
              {name.split(" ")[0]}
            </SegmentedItem>
          ))}
        </Segmented>
        <NumberInput
          size="xl"
          fullWidth
          stepper
          step={50}
          min={50}
          max={5000}
          defaultValue={250}
          unit={t.currency}
          aria-label={t.amount}
        />
      </CardContent>
      <CardFooter>
        <SlideButton label={t.slide} successText={t.sent} resetAfter={2400} onConfirm={send} />
      </CardFooter>
    </Card>
  );
}

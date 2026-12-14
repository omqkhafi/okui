// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { HoldButton } from "@/components/okui/hold-button";
import { Icon } from "@/components/okui/icon";
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTitle,
} from "@/components/okui/timeline";
import { CheckIcon } from "@/lib/okui/icons/check";

import { wait, type SceneProps } from "./scene";

const COPY = {
  en: {
    title: "Ship 2.4",
    description: "main · 212 checks",
    name: "Release steps",
    steps: [
      ["Build", "Passed in 48 seconds"],
      ["Tests", "4,985 passed"],
      ["Review", "Approved by Sara"],
    ],
    live: "Production",
    waiting: "Waiting for you",
    done: "Live for everyone",
    hold: "Hold to deploy",
    deployed: "Deployed",
    again: "Roll back",
  },
  ar: {
    title: "إطلاق 2.4",
    description: "main · 212 فحصًا",
    name: "خطوات الإصدار",
    steps: [
      ["البناء", "نجح خلال 48 ثانية"],
      ["الاختبارات", "نجح 4,985 اختبارًا"],
      ["المراجعة", "وافقت سارة"],
    ],
    live: "الإنتاج",
    waiting: "بانتظارك",
    done: "متاح للجميع",
    hold: "اضغط مطولًا للنشر",
    deployed: "نُشر",
    again: "تراجع",
  },
} as const;

export function ReleaseScene({ lang }: SceneProps) {
  const t = COPY[lang];
  const [live, setLive] = useState(false);
  const deploy = async () => {
    await wait(1300);
    setLive(true);
  };
  return (
    <Card>
      {live ? <Beam once tone="success" /> : null}
      <CardHeader>
        <CardTitle>{t.title}</CardTitle>
        <CardDescription>{t.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Timeline size="sm" aria-label={t.name}>
          {t.steps.map(([title, detail]) => (
            <TimelineItem key={title} value={title} status="complete">
              <TimelineMarker>
                <Icon icon={CheckIcon} />
              </TimelineMarker>
              <TimelineConnector />
              <TimelineTitle>{title}</TimelineTitle>
              <TimelineDescription>{detail}</TimelineDescription>
            </TimelineItem>
          ))}
          <TimelineItem value="live" status={live ? "complete" : "current"}>
            <TimelineMarker>{live ? <Icon icon={CheckIcon} /> : null}</TimelineMarker>
            <TimelineConnector />
            <TimelineTitle>{t.live}</TimelineTitle>
            <TimelineDescription>{live ? t.done : t.waiting}</TimelineDescription>
          </TimelineItem>
        </Timeline>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        {live ? (
          <Button variant="ghost" onClick={() => setLive(false)}>
            {t.again}
          </Button>
        ) : null}
        <HoldButton
          key={String(live)}
          disabled={live}
          successText={t.deployed}
          onHold={deploy}
          holdDuration={1200}
        >
          {live ? t.deployed : t.hold}
        </HoldButton>
      </CardFooter>
    </Card>
  );
}

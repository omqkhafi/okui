// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Gauge } from "@/components/okui/gauge-chart";

import type { SceneProps } from "./scene";

const COPY = {
  en: {
    title: "Storage",
    description: "Team plan, 100 GB",
    used: "GB used",
    media: "Media",
    files: "Files",
    backups: "Backups",
    free: "Clear old backups",
    undo: "Undo",
    unit: "GB",
  },
  ar: {
    title: "التخزين",
    description: "خطة الفريق، 100 جيجابايت",
    used: "ج.ب مستخدمة",
    media: "الوسائط",
    files: "الملفات",
    backups: "النسخ",
    free: "احذف النسخ القديمة",
    undo: "تراجع",
    unit: "ج.ب",
  },
} as const;

export function StorageScene({ lang }: SceneProps) {
  const t = COPY[lang];
  const [cleared, setCleared] = useState(false);
  const parts = [
    ["media", 46],
    ["files", 21],
    ["backups", cleared ? 4 : 24],
  ] as const;
  const used = parts.reduce((sum, [, size]) => sum + size, 0);
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.title}</CardTitle>
        <CardDescription>{t.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-3">
        <div className="w-full max-w-60" dir="ltr">
          <Gauge
            value={used}
            centerValue={used}
            defaultLabel={t.used}
            totalNotches={56}
            spacing={28}
            zones={[{ from: 85, to: 100, color: "var(--destructive)" }]}
            zoneDisplay="fill"
            minWidth={0}
          />
        </div>
        <dl className="grid w-full grid-cols-3 gap-2 text-center">
          {parts.map(([part, size]) => (
            <div key={part} className="rounded-(--ok-radius-control) bg-muted/60 px-2 py-2">
              <dt className="truncate text-xs text-muted-foreground">{t[part]}</dt>
              <dd className="text-sm font-semibold tabular-nums">
                {size} {t.unit}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
      <CardFooter className="justify-end">
        <Button variant={cleared ? "ghost" : "secondary"} onClick={() => setCleared(!cleared)}>
          {cleared ? t.undo : t.free}
        </Button>
      </CardFooter>
    </Card>
  );
}

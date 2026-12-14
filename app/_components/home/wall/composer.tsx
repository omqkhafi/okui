// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { Avatar } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Kbd } from "@/components/okui/kbd";
import { Loader } from "@/components/okui/loader";
import { Segmented } from "@/components/okui/segmented";
import { Textarea } from "@/components/okui/textarea";
import { Wave } from "@/components/okui/wave";
import { ArrowUpIcon } from "@/lib/okui/icons/arrow-up";
import { AttachmentIcon } from "@/lib/okui/icons/attachment";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { FileIcon } from "@/lib/okui/icons/file";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";
import { MicIcon } from "@/lib/okui/icons/mic";
import { RefreshIcon } from "@/lib/okui/icons/refresh";
import { ThumbsDownIcon } from "@/lib/okui/icons/thumbs-down";
import { ThumbsUpIcon } from "@/lib/okui/icons/thumbs-up";

import type { SceneProps } from "./scene";

const COPY = {
  en: {
    title: "Assistant",
    description: "Release 2.4",
    model: "Model",
    fast: "Fast",
    deep: "Thorough",
    name: "OKUI Assistant",
    writing: "Writing",
    placeholder: "Ask about the release",
    attach: "Attach a file",
    voice: "Dictate",
    send: "Send",
    sources: "Sources",
    copy: "Copy the answer",
    good: "Good answer",
    bad: "Poor answer",
    retry: "Write it again",
    asks: [
      {
        id: "note",
        label: "Release note",
        prompt: "Draft the release note for 2.4",
        lines: [
          "Search now finds Arabic words with or without diacritics.",
          "Exports run in the background and tell you when they are ready.",
          "Every control keeps its focus mark under high contrast.",
          "Booking now shows how many places are left at each time.",
        ],
        stats: [
          ["New", 3],
          ["Fixed", 12],
          ["Breaking", 0],
        ],
        sources: ["changelog.md", "review-notes.pdf"],
      },
      {
        id: "tasks",
        label: "What is left",
        prompt: "What is left before Sunday?",
        lines: [
          "Sara writes the announcement.",
          "Omar checks the invoices against the new totals.",
          "Huda signs off the Arabic screens.",
          "Release goes out after the last review, not before.",
        ],
        stats: [
          ["Open", 3],
          ["Blocked", 1],
          ["Days left", 2],
        ],
        sources: ["sprint-board.csv", "meeting-notes.txt"],
      },
      {
        id: "risks",
        label: "Risks",
        prompt: "What could go wrong on Sunday?",
        lines: [
          "The export queue is new: watch it for the first hour.",
          "Two customers still use the old address of the API.",
          "Sunday is a holiday for part of the support team.",
          "The new totals round differently on old invoices.",
        ],
        stats: [
          ["High", 1],
          ["Medium", 2],
          ["Low", 4],
        ],
        sources: ["incidents.csv", "support-rota.pdf"],
      },
    ],
  },
  ar: {
    title: "المساعد",
    description: "الإصدار 2.4",
    model: "النموذج",
    fast: "سريع",
    deep: "متأنٍّ",
    name: "مساعد OKUI",
    writing: "يكتب",
    placeholder: "اسأل عن الإصدار",
    attach: "أرفق ملفًا",
    voice: "إملاء",
    send: "إرسال",
    sources: "المصادر",
    copy: "انسخ الإجابة",
    good: "إجابة جيدة",
    bad: "إجابة ضعيفة",
    retry: "اكتبها من جديد",
    asks: [
      {
        id: "note",
        label: "ملاحظة الإصدار",
        prompt: "اكتب ملاحظة الإصدار 2.4",
        lines: [
          "البحث يجد الكلمات العربية بالتشكيل ومن دونه.",
          "التصدير يعمل في الخلفية ويخبرك حين يجهز.",
          "كل عنصر يحتفظ بعلامة التركيز مع التباين العالي.",
          "الحجز يعرض الآن عدد الأماكن المتبقية لكل موعد.",
        ],
        stats: [
          ["جديد", 3],
          ["أُصلح", 12],
          ["كاسر", 0],
        ],
        sources: ["changelog.md", "review-notes.pdf"],
      },
      {
        id: "tasks",
        label: "ما المتبقي",
        prompt: "ما المتبقي قبل الأحد؟",
        lines: [
          "سارة تكتب الإعلان.",
          "عمر يطابق الفواتير مع المجاميع الجديدة.",
          "هدى تعتمد الشاشات العربية.",
          "الإصدار يخرج بعد المراجعة الأخيرة لا قبلها.",
        ],
        stats: [
          ["مفتوحة", 3],
          ["متوقفة", 1],
          ["أيام باقية", 2],
        ],
        sources: ["sprint-board.csv", "meeting-notes.txt"],
      },
      {
        id: "risks",
        label: "المخاطر",
        prompt: "ما الذي قد يتعثر يوم الأحد؟",
        lines: [
          "طابور التصدير جديد: راقبه في الساعة الأولى.",
          "عميلان ما زالا يستخدمان عنوان الواجهة القديم.",
          "الأحد إجازة لجزء من فريق الدعم.",
          "المجاميع الجديدة تُقرَّب بشكل مختلف في الفواتير القديمة.",
        ],
        stats: [
          ["عالية", 1],
          ["متوسطة", 2],
          ["منخفضة", 4],
        ],
        sources: ["incidents.csv", "support-rota.pdf"],
      },
    ],
  },
} as const;

// The centerpiece of the wall: a composer with a light inside its edge. A suggestion asks, the
// light runs while the answer is written, and the answer washes out from where it was asked.
export function ComposerScene({ lang }: SceneProps) {
  const t = COPY[lang];
  const [asked, setAsked] = useState(0);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const ask = t.asks[asked]!;

  const run = (next: number) => {
    clearTimeout(timer.current);
    setAsked(next);
    setDraft("");
    setBusy(true);
    timer.current = setTimeout(() => setBusy(false), 2200);
  };

  return (
    <Card className="scene-composer">
      <CardHeader>
        <CardTitle>{t.title}</CardTitle>
        <CardDescription>{t.description}</CardDescription>
        <CardAction>
          <Segmented
            size="sm"
            aria-label={t.model}
            defaultValue="fast"
            options={[
              { value: "fast", label: t.fast },
              { value: "deep", label: t.deep },
            ]}
          />
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <p className="ms-auto max-w-[85%] rounded-(--ok-radius-surface) bg-muted px-4 py-2.5 text-sm">
          {ask.prompt}
        </p>
        <Wave screen={busy ? "busy" : ask.id} type="center" className="flex-1">
          <div className="flex min-h-80 gap-3">
            <Avatar size="sm" aria-label={t.name}>
              <span className="flex size-full items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Icon icon={MagicWandIcon} size={14} />
              </span>
            </Avatar>
            <div role="status" className="flex min-w-0 flex-1 flex-col gap-5 text-sm">
              {busy ? (
                <p className="flex items-center gap-2 text-muted-foreground">
                  <Loader variant="dots" size="sm" label={t.writing} />
                </p>
              ) : (
                <>
                  <ul className="flex flex-col gap-3">
                    {ask.lines.map((line, at) => (
                      <li key={line} className="scene-line" style={{ "--at": at } as CSSProperties}>
                        <Icon
                          icon={CheckIcon}
                          size={16}
                          className="mt-0.5 shrink-0 text-muted-foreground"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                  <dl className="mt-auto grid grid-cols-3 gap-2">
                    {ask.stats.map(([name, count]) => (
                      <div
                        key={name}
                        className="rounded-(--ok-radius-control) bg-muted/55 px-3 py-2.5"
                      >
                        <dd className="text-2xl font-semibold tabular-nums">{count}</dd>
                        <dt className="truncate text-xs text-muted-foreground">{name}</dt>
                      </div>
                    ))}
                  </dl>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="me-1 text-xs text-muted-foreground">{t.sources}</span>
                    {ask.sources.map((source) => (
                      <Badge key={source} variant="secondary" size="lg">
                        <Icon icon={FileIcon} />
                        <span dir="ltr">{source}</span>
                      </Badge>
                    ))}
                    <span className="ms-auto flex">
                      <Button size="icon-sm" variant="ghost" aria-label={t.copy}>
                        <Icon icon={CopyIcon} />
                      </Button>
                      <Button size="icon-sm" variant="ghost" aria-label={t.good}>
                        <Icon icon={ThumbsUpIcon} />
                      </Button>
                      <Button size="icon-sm" variant="ghost" aria-label={t.bad}>
                        <Icon icon={ThumbsDownIcon} />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={t.retry}
                        onClick={() => run(asked)}
                      >
                        <Icon icon={RefreshIcon} />
                      </Button>
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </Wave>
      </CardContent>

      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {t.asks.map((item, at) => (
            <Button
              key={item.id}
              size="sm"
              variant={at === asked ? "secondary" : "ghost"}
              aria-pressed={at === asked}
              onClick={() => run(at)}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <div className="scene-compose">
          <Beam
            motion={busy ? "travel" : "pulse"}
            brightness={busy ? 1.4 : 0.9}
            duration={busy ? 1600 : undefined}
          />
          <Textarea
            variant="bare"
            rows={2}
            fullWidth
            aria-label={t.placeholder}
            placeholder={t.placeholder}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <div className="relative flex items-center gap-1">
            <Button size="icon-sm" variant="ghost" aria-label={t.attach}>
              <Icon icon={AttachmentIcon} />
            </Button>
            <Button size="icon-sm" variant="ghost" aria-label={t.voice}>
              <Icon icon={MicIcon} />
            </Button>
            <span className="ms-auto">
              <Kbd keys="mod+enter" />
            </span>
            <Button size="sm" className="ms-2" onClick={() => run((asked + 1) % t.asks.length)}>
              <Icon icon={ArrowUpIcon} />
              {t.send}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Wave } from "@/components/okui/wave";
import { ListCheckIcon } from "@/lib/okui/icons/list-check";
import { ListIcon } from "@/lib/okui/icons/list";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";
import { TranslateIcon } from "@/lib/okui/icons/translate";

const ASKS = [
  {
    id: "summary",
    name: "لخّص",
    icon: ListIcon,
    answer: "يطلق الفريق البحث الجديد يوم الأحد، ويراجع الفوترة الأسبوع القادم.",
  },
  {
    id: "tasks",
    name: "استخرج المهام",
    icon: ListCheckIcon,
    answer: "تكتب سارة ملاحظة الإصدار، ويراجع عمر الفواتير، وكلاهما قبل الخميس.",
  },
  {
    id: "translation",
    name: "ترجم إلى الإنجليزية",
    icon: TranslateIcon,
    answer: "The team ships the new search on Sunday.",
  },
];

// Out from the pressed suggestion: the answer opens where the question was asked.
export default function WaveAssistantArExample() {
  const [asked, setAsked] = useState<string>();
  const ask = ASKS.find(({ id }) => id === asked);

  return (
    <Card className="w-full max-w-sm py-0">
      <Wave screen={asked ?? "ask"} type="center">
        <div className="flex min-h-72 flex-col gap-3 p-6">
          <p className="flex items-center gap-2 font-semibold">
            <Icon icon={ask?.icon ?? MagicWandIcon} />
            {ask?.name ?? "المساعد"}
          </p>
          {ask ? (
            <>
              <p
                role="status"
                className="rounded-(--ok-radius-surface) bg-muted/50 p-4"
                dir="auto"
                lang={ask.id === "translation" ? "en" : undefined}
              >
                {ask.answer}
              </p>
              <Button
                variant="ghost"
                className="mt-auto self-end"
                onClick={() => setAsked(undefined)}
              >
                اسأل من جديد
              </Button>
            </>
          ) : (
            <>
              <p className="text-muted-foreground">ماذا أفعل بملاحظة الاجتماع هذه؟</p>
              {ASKS.map(({ id, name, icon }) => (
                <Button
                  key={id}
                  variant="secondary"
                  size="lg"
                  fullWidth
                  className="justify-start"
                  onClick={() => setAsked(id)}
                >
                  <Icon icon={icon} />
                  {name}
                </Button>
              ))}
            </>
          )}
        </div>
      </Wave>
    </Card>
  );
}

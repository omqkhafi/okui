"use client";

import { useState, type ReactNode } from "react";

import { Icon } from "@/components/okui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextStrikethroughIcon } from "@/lib/okui/icons/text-strikethrough";
import { TextUnderlineIcon } from "@/lib/okui/icons/text-underline";
import { useOutcome } from "@/docs/outcome"; // @outcome

const STYLES = [
  { value: "bold", label: "غامق", icon: TextBoldIcon, style: "font-bold" },
  { value: "italic", label: "مائل", icon: TextItalicIcon, style: "italic" },
  { value: "underline", label: "تسطير", icon: TextUnderlineIcon, style: "underline" },
  { value: "strike", label: "يتوسطه خط", icon: TextStrikethroughIcon, style: "line-through" },
];
const SORTS = [
  { value: "recent", label: "الأحدث", order: ["الميثاق", "التدقيق", "الهوية"] },
  { value: "popular", label: "الأكثر رواجًا", order: ["الهوية", "الميثاق", "التدقيق"] },
  { value: "name", label: "الاسم", order: ["التدقيق", "الهوية", "الميثاق"] },
];

function Look({ code, children }: { code: string; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-start gap-3 rounded-(--ok-radius-surface) bg-card p-4 shadow-md">
      <code dir="ltr" className="text-xs text-muted-foreground">
        {code}
      </code>
      {children}
    </div>
  );
}

// Joined into one bar, spread over the width, or stacked: a vertical group moves with Up and Down.
export default function ToggleGroupLayoutExample() {
  const outcome = useOutcome(); // @outcome
  const [styles, setStyles] = useState(["bold"]);
  const [billing, setBilling] = useState("yearly");
  const [sort, setSort] = useState("recent");
  const text = STYLES.filter((s) => styles.includes(s.value)).map((s) => s.style);

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <Look code="spacing={0}">
        <ToggleGroup
          multiple
          spacing={0}
          variant="soft"
          aria-label="التنسيق"
          value={styles}
          onValueChange={(value) => {
            setStyles(value);
            outcome(value); // @outcome
          }}
        >
          {STYLES.map((s) => (
            <ToggleGroupItem key={s.value} value={s.value} aria-label={s.label}>
              <Icon icon={s.icon} />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <p className={text.join(" ")}>انتقل الإطلاق إلى الخميس.</p>
      </Look>
      <Look code="fullWidth">
        <ToggleGroup
          fullWidth
          variant="solid"
          aria-label="الفوترة"
          deselectable={false}
          value={[billing]}
          onValueChange={(value) => {
            setBilling(value[0]!);
            outcome(value); // @outcome
          }}
        >
          <ToggleGroupItem value="monthly">شهريًا</ToggleGroupItem>
          <ToggleGroupItem value="yearly">سنويًا</ToggleGroupItem>
        </ToggleGroup>
        <p role="status">{billing === "monthly" ? "12$ في الشهر" : "120$ في السنة، شهران مجانًا"}</p>
      </Look>
      <Look code='orientation="vertical"'>
        <div className="flex w-full items-start justify-between gap-4">
          <ToggleGroup
            orientation="vertical"
            aria-label="الترتيب"
            deselectable={false}
            value={[sort]}
            onValueChange={(value) => {
              setSort(value[0]!);
              outcome(value); // @outcome
            }}
          >
            {SORTS.map((s) => (
              <ToggleGroupItem key={s.value} value={s.value}>
                {s.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <ol className="list-decimal ps-5 text-sm">
            {SORTS.find((s) => s.value === sort)!.order.map((item) => (
              <li
                key={item}
                className="py-1 transition-opacity duration-500 motion-reduce:transition-none starting:opacity-0"
              >
                {item}
              </li>
            ))}
          </ol>
        </div>
      </Look>
    </div>
  );
}

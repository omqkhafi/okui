"use client";

import { useState } from "react";

import type { FloatPosition } from "@/components/okui/float";
import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { AddIcon } from "@/lib/okui/icons/add";

const PLACES: { value: FloatPosition; name: string }[] = [
  { value: "top-start", name: "أعلى البداية" },
  { value: "top-center", name: "أعلى الوسط" },
  { value: "top-end", name: "أعلى النهاية" },
  { value: "center-start", name: "وسط البداية" },
  { value: "center", name: "الوسط" },
  { value: "center-end", name: "وسط النهاية" },
  { value: "bottom-start", name: "أسفل البداية" },
  { value: "bottom-center", name: "أسفل الوسط" },
  { value: "bottom-end", name: "أسفل النهاية" },
];
const OFFSETS = ["16", "32", "48"];

// One button and nine places. The picker is laid out like the page, so each dot is where it goes.
export default function ButtonFloatPlaceExample() {
  const [position, setPosition] = useState<FloatPosition>("bottom-end");
  const [offset, setOffset] = useState("16");

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4 sm:flex-row">
      <div className="flex shrink-0 flex-col items-center gap-3">
        <ToggleGroup
          aria-label="الموضع"
          variant="soft"
          deselectable={false}
          value={[position]}
          onValueChange={([value]) => value && setPosition(value as FloatPosition)}
          className="grid grid-cols-3"
        >
          {PLACES.map((place) => (
            <ToggleGroupItem key={place.value} value={place.value} aria-label={place.name}>
              <span aria-hidden className="size-1.5 rounded-(--ok-radius-full) bg-current" />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup
          aria-label="الإزاحة"
          size="sm"
          variant="soft"
          spacing={0}
          deselectable={false}
          value={[offset]}
          onValueChange={([value]) => value && setOffset(value)}
        >
          {OFFSETS.map((value) => (
            <ToggleGroupItem key={value} value={value}>
              {value}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <figure className="flex w-full min-w-0 flex-col items-center gap-2">
        <div className="relative h-64 w-full overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
          <div aria-hidden className="flex flex-col gap-2 p-4">
            {["w-2/3", "w-full", "w-5/6", "w-1/2"].map((width) => (
              <span key={width} className={`h-2 rounded-(--ok-radius-full) bg-muted ${width}`} />
            ))}
          </div>
          <FloatButton
            anchor="container"
            position={position}
            offset={Number(offset)}
            aria-label="إضافة"
          >
            <Icon icon={AddIcon} />
          </FloatButton>
        </div>
        <figcaption>
          <code dir="ltr" className="text-xs text-muted-foreground">
            {`position="${position}" offset={${offset}}`}
          </code>
        </figcaption>
      </figure>
    </div>
  );
}

"use client";

import { useState } from "react";

import { Button, ButtonGroup, ButtonGroupText } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Menu, MenuContent, MenuTrigger } from "@/components/okui/menu";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";

const FILES = [
  { name: "الميزانية", day: 3 },
  { name: "جدول الأعمال", day: 9 },
  { name: "العقد", day: 6 },
];
const SORTS = [
  { value: "newest", label: "الأحدث" },
  { value: "oldest", label: "الأقدم" },
  { value: "name", label: "الاسم" },
];

export default function ButtonGroupTextExample() {
  const [sort, setSort] = useState("newest");
  const sorted = [...FILES].sort((a, b) =>
    sort === "name"
      ? a.name.localeCompare(b.name)
      : sort === "oldest"
        ? a.day - b.day
        : b.day - a.day,
  );

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
      <ButtonGroup aria-label="الترتيب">
        <ButtonGroupText>رتّب حسب</ButtonGroupText>
        <Menu items={SORTS} onAction={setSort}>
          <MenuTrigger render={<Button variant="secondary" />}>
            {SORTS.find((item) => item.value === sort)?.label}
            <Icon icon={ChevronDownIcon} data-icon="inline-end" />
          </MenuTrigger>
          <MenuContent />
        </Menu>
      </ButtonGroup>
      <ul aria-label="الملفات" className="flex w-full flex-col gap-2 text-sm">
        {sorted.map((file) => (
          <li
            key={file.name}
            className="flex justify-between gap-3 rounded-(--ok-radius-control) bg-muted/50 px-3 py-2"
          >
            <span>{file.name}</span>
            <span className="text-muted-foreground">{file.day} مايو</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

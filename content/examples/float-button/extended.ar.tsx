"use client";

import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { RefreshIcon } from "@/lib/okui/icons/refresh";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const NOTES = ["قائمة السفر", "ملاحظات الاجتماع", "كتب للقراءة"];

export default function ButtonFloatExtendedExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
      <ul className="flex flex-col gap-2 p-4 text-sm">
        {NOTES.map((note) => (
          <li key={note} className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2">
            {note}
          </li>
        ))}
      </ul>
      <FloatButton
        anchor="container"
        size="xl"
        loadingText="جارٍ المزامنة"
        successText="تمت المزامنة"
        errorText="أعد المحاولة"
        onClick={() => wait(1500)}
      >
        <Icon icon={RefreshIcon} data-icon="inline-start" />
        مزامنة
      </FloatButton>
    </div>
  );
}

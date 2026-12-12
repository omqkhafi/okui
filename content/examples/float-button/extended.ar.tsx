"use client";

import { RefreshIcon } from "@hugeicons/core-free-icons";

import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonFloatExtendedExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <div className="h-2 w-full rounded-full bg-muted" />
        <div className="h-2 w-5/6 rounded-full bg-muted" />
        <div className="h-2 w-2/3 rounded-full bg-muted" />
      </div>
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

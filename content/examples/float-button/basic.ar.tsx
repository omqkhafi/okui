"use client";

import { Add01Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";

import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";

export default function ButtonFloatBasicExample() {
  const [count, setCount] = useState(2);

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <ul className="flex h-full flex-col gap-2 overflow-auto p-4 pb-20">
        {Array.from({ length: count }, (_, index) => (
          <li
            key={index}
            className="rounded-(--ok-radius-control) border border-border px-3 py-2 text-sm"
          >
            ملاحظة {index + 1}
          </li>
        ))}
      </ul>
      <FloatButton
        anchor="container"
        aria-label="ملاحظة جديدة"
        onClick={() => setCount((n) => n + 1)}
      >
        <Icon icon={Add01Icon} />
      </FloatButton>
    </div>
  );
}

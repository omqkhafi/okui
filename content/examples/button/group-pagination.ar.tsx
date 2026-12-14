"use client";

import { useState } from "react";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";

const PAGES = [
  ["دليل الهوية.pdf", "خطة الإطلاق.doc", "الميزانية.xls"],
  ["ملاحظات المقابلات.txt", "ملفات الشعار.zip", "خارطة الطريق.pdf"],
  ["الحزمة الإعلامية.zip", "نتائج الاستبيان.xls", "ملاحظات الإصدار.doc"],
];

const CURRENT = "bg-foreground/14 font-semibold hover:bg-foreground/18";

export default function ButtonGroupPaginationExample() {
  const [page, setPage] = useState(0);

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
      <ul aria-label="الملفات" className="flex w-full flex-col gap-2 text-sm">
        {PAGES[page]!.map((file) => (
          <li
            key={file}
            className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0"
          >
            {file}
          </li>
        ))}
      </ul>
      <ButtonGroup aria-label="ترقيم الصفحات">
        <Button
          variant="secondary"
          size="icon"
          aria-label="الصفحة السابقة"
          disabled={page === 0}
          focusableWhenDisabled
          onClick={() => setPage((n) => n - 1)}
        >
          <Icon icon={ChevronLeftIcon} />
        </Button>
        {PAGES.map((_, n) => (
          <Button
            key={n}
            variant="secondary"
            // The current page is a step of fill, not the solid one: that is for the main action.
            className={n === page ? CURRENT : undefined}
            aria-current={n === page ? "page" : undefined}
            onClick={() => setPage(n)}
          >
            {n + 1}
          </Button>
        ))}
        <Button
          variant="secondary"
          size="icon"
          aria-label="الصفحة التالية"
          disabled={page === PAGES.length - 1}
          focusableWhenDisabled
          onClick={() => setPage((n) => n + 1)}
        >
          <Icon icon={ChevronRightIcon} />
        </Button>
      </ButtonGroup>
      <p role="status" className="sr-only">
        الصفحة {page + 1} من {PAGES.length}
      </p>
    </div>
  );
}

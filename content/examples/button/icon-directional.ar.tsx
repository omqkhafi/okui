"use client";

import { useState } from "react";

import { Button, ButtonGroup } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";

const PAGES = ["اختر اسمًا لمساحة العمل.", "ادعُ من تعمل معهم.", "أنشئ مشروعك الأول."];

export default function ButtonIconDirectionalExample() {
  const [page, setPage] = useState(0);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>البدء</CardTitle>
        <CardDescription>
          <span className="tabular-nums">{page + 1}</span> من {PAGES.length}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p
          role="status"
          className="min-h-16 rounded-(--ok-radius-control) bg-muted/50 px-3 py-2 text-sm"
        >
          {PAGES[page]}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <ButtonGroup aria-label="الصفحات">
          <Button
            variant="secondary"
            disabled={page === 0}
            focusableWhenDisabled
            onClick={() => setPage(page - 1)}
          >
            <Icon icon={ChevronLeftIcon} data-icon="inline-start" />
            السابق
          </Button>
          <Button
            variant="secondary"
            disabled={page === PAGES.length - 1}
            focusableWhenDisabled
            onClick={() => setPage(page + 1)}
          >
            التالي
            <Icon icon={ChevronRightIcon} data-icon="inline-end" />
          </Button>
        </ButtonGroup>
      </CardFooter>
    </Card>
  );
}

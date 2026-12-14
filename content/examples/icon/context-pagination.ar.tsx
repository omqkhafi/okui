"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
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

const pages = [
  ["عائشة فاروق", "خالد ناصر", "دانة منصور"],
  ["حمزة إدريس", "رنا قاسم", "سامي طارق"],
  ["يارا سالم", "زيد بركات", "لينا عوض"],
];

// Previous and next use one pair of arrows. In an Arabic page `Icon` mirrors both, so the previous
// arrow still points toward where the reader came from. The text names each button, and the icon
// beside it is decoration. Both are disabled at the ends.
export default function IconContextPaginationExample() {
  const [page, setPage] = React.useState(0);
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>المشاركون</CardTitle>
        <CardDescription>
          الصفحة {page + 1} من {pages.length}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2 text-sm">
          {(pages[page] ?? []).map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="justify-between">
        <Button
          variant="secondary"
          disabled={page === 0}
          onClick={() => setPage((current) => current - 1)}
        >
          <Icon icon={ChevronLeftIcon} data-icon="inline-start" />
          السابق
        </Button>
        <Button
          variant="secondary"
          disabled={page === pages.length - 1}
          onClick={() => setPage((current) => current + 1)}
        >
          التالي
          <Icon icon={ChevronRightIcon} data-icon="inline-end" />
        </Button>
      </CardFooter>
    </Card>
  );
}

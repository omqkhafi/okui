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

const PAGES = [
  "Pick a name for the workspace.",
  "Invite the people you work with.",
  "Create your first project.",
];

export default function ButtonIconDirectionalExample() {
  const [page, setPage] = useState(0);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Getting started</CardTitle>
        <CardDescription>
          <span className="tabular-nums">{page + 1}</span> of {PAGES.length}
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
        <ButtonGroup aria-label="Pages">
          <Button
            variant="secondary"
            disabled={page === 0}
            focusableWhenDisabled
            onClick={() => setPage(page - 1)}
          >
            <Icon icon={ChevronLeftIcon} data-icon="inline-start" />
            Back
          </Button>
          <Button
            variant="secondary"
            disabled={page === PAGES.length - 1}
            focusableWhenDisabled
            onClick={() => setPage(page + 1)}
          >
            Next
            <Icon icon={ChevronRightIcon} data-icon="inline-end" />
          </Button>
        </ButtonGroup>
      </CardFooter>
    </Card>
  );
}

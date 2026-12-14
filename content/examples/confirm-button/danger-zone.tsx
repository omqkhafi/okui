"use client";

import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { ConfirmButton } from "@/components/okui/confirm-button";
import { Icon } from "@/components/okui/icon";
import { TrashIcon } from "@/lib/okui/icons/trash";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ConfirmButtonDangerZoneExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Northwind redesign</CardTitle>
        <CardDescription>Deleting removes its files and history.</CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        <ConfirmButton
          variant="destructive"
          label="Delete project"
          icon={<Icon icon={TrashIcon} />}
          prompt="Delete it?"
          confirmLabel="Delete"
          pendingLabel="Deleting…"
          doneLabel="Deleted"
          onConfirm={() => wait(1200)}
        />
      </CardFooter>
    </Card>
  );
}

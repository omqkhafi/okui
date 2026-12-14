import * as React from "react";

import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  createDialogController,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/okui/dialog";

type Invoice = { id: string; customer: string; amount: string };

const invoices: Invoice[] = [
  { id: "INV-001", customer: "Acme", amount: "250" },
  { id: "INV-002", customer: "Globex", amount: "150" },
  { id: "INV-003", customer: "Initech", amount: "350" },
];

// One dialog for a whole list. Each trigger passes its row as `payload` and connects through the same controller; the content reads the active row from its state. Focus returns to the row that opened it.
export default function DialogControllerExample() {
  const outcome = useOutcome(); // @outcome
  const [dialog] = React.useState(() => createDialogController<Invoice>());
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ul className="flex flex-col divide-y divide-border rounded-(--ok-radius-surface) border border-border">
        {invoices.map((invoice) => (
          <li key={invoice.id} className="flex items-center gap-3 px-3 py-2 text-sm">
            <span className="flex-1">{invoice.customer}</span>
            <span dir="ltr" className="text-muted-foreground tabular-nums">
              {invoice.amount} USD
            </span>
            <DialogTrigger
              controller={dialog}
              payload={invoice}
              aria-label={`Remind ${invoice.customer}`}
              render={<Button variant="ghost" size="sm" />}
            >
              Remind
            </DialogTrigger>
          </li>
        ))}
      </ul>
      <Dialog
        controller={dialog}
        onOpenChange={(open, details) => {
          if (!open) outcome(details.returnValue ?? details.reason); // @outcome
        }}
      >
        <DialogContent<Invoice>>
          {(state) => (
            <>
              <DialogHeader>
                <DialogTitle>Remind {state.payload?.customer}</DialogTitle>
                <DialogDescription>
                  {state.payload?.id}: the billing contact gets an email about this invoice.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
                <DialogClose render={<Button />} value="sent">
                  Send reminder
                </DialogClose>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

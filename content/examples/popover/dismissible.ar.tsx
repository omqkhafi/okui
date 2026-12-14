"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// While there is unsaved work `dismissible` is false: Escape and an outside press keep the popover
// open and report `onDismissAttempt`, which is where to ask. The trigger and Close parts still close it.
export default function PopoverDismissibleExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(false);
  const [note, setNote] = React.useState("");
  const [asking, setAsking] = React.useState(false);
  const close = () => {
    setOpen(false);
    setNote("");
    setAsking(false);
  };
  return (
    <Popover
      open={open}
      onOpenChange={(next) => (next ? setOpen(true) : close())}
      dismissible={note === ""}
      onDismissAttempt={(details) => {
        outcome(details.reason); // @outcome
        setAsking(true);
      }}
    >
      <PopoverTrigger render={<Button variant="secondary" />}>إضافة ملاحظة</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>إضافة ملاحظة</PopoverTitle>
          <PopoverDescription>لا يراها إلا فريقك.</PopoverDescription>
        </PopoverHeader>
        <Field>
          <FieldLabel>الملاحظة</FieldLabel>
          <Textarea
            fullWidth
            value={note}
            onChange={(event) => setNote(event.currentTarget.value)}
            placeholder="اتصل بالمطبعة بخصوص النماذج."
          />
        </Field>
        {asking ? (
          <div role="alert" className="flex flex-col gap-2 text-sm">
            تجاهل ملاحظتك؟
            <PopoverFooter>
              <Button variant="secondary" size="sm" onClick={() => setAsking(false)}>
                متابعة التحرير
              </Button>
              <Button variant="destructive" size="sm" onClick={close}>
                تجاهل
              </Button>
            </PopoverFooter>
          </div>
        ) : (
          <PopoverFooter>
            <PopoverClose render={<Button variant="secondary" size="sm" />}>إلغاء</PopoverClose>
            <Button size="sm" onClick={close}>
              حفظ
            </Button>
          </PopoverFooter>
        )}
      </PopoverContent>
    </Popover>
  );
}

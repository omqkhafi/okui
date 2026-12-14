"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

// With `dismissible` false, Escape, a press outside and a swipe leave the drawer open and report
// `onDismissAttempt`, which is where to ask. The swipe resists and springs back. The Close parts and
// a controller can still close it.
export default function DrawerDismissibleExample() {
  const outcome = useOutcome(); // @outcome
  const [note, setNote] = React.useState("");
  const [asking, setAsking] = React.useState(false);
  return (
    <Drawer
      dismissible={note === ""}
      onOpenChange={(open) => {
        if (!open) {
          setNote("");
          setAsking(false);
        }
      }}
      onDismissAttempt={(details) => {
        outcome(details.reason); // @outcome
        setAsking(true);
      }}
    >
      <DrawerTrigger render={<Button variant="secondary" />}>كتابة منشور</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>كتابة منشور</DrawerTitle>
          <DrawerDescription>يبقى محفوظًا إلى أن تنشره أو تتخلّى عنه.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <Field>
            <FieldLabel>المنشور</FieldLabel>
            <Textarea
              fullWidth
              value={note}
              onChange={(event) => setNote(event.currentTarget.value)}
              placeholder="ما الذي يدور في بالك؟"
            />
          </Field>
        </DrawerBody>
        <DrawerFooter>
          {asking ? (
            <DrawerClose render={<Button variant="destructive" />}>تجاهل</DrawerClose>
          ) : (
            <DrawerClose render={<Button variant="secondary" />}>إلغاء</DrawerClose>
          )}
          <DrawerClose render={<Button />} value="post" disabled={note === ""}>
            نشر
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

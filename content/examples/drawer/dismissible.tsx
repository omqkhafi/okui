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
      <DrawerTrigger render={<Button variant="secondary" />}>Write a post</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Write a post</DrawerTitle>
          <DrawerDescription>It is kept until you post or discard it.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <Field>
            <FieldLabel>Post</FieldLabel>
            <Textarea
              fullWidth
              value={note}
              onChange={(event) => setNote(event.currentTarget.value)}
              placeholder="What is on your mind?"
            />
          </Field>
        </DrawerBody>
        <DrawerFooter>
          {asking ? (
            <DrawerClose render={<Button variant="destructive" />}>Discard</DrawerClose>
          ) : (
            <DrawerClose render={<Button variant="secondary" />}>Cancel</DrawerClose>
          )}
          <DrawerClose render={<Button />} value="post" disabled={note === ""}>
            Post
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

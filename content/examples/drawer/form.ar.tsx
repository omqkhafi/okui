"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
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

// A Close part's `action` may return a Promise: the sheet stays open while it runs, whether it was
// pressed or closed by Escape or a swipe, and the part reports `pending` and `error` to its children.
// `keepMounted` keeps the fields as they were when the drawer opens again.
export default function DrawerFormExample() {
  const [saved, setSaved] = React.useState("سارة العتيبي");
  const name = React.useRef<HTMLInputElement>(null);
  const save = () =>
    new Promise<void>((done) =>
      setTimeout(() => {
        setSaved(name.current?.value ?? saved);
        done();
      }, 900),
    );
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="m-0 text-sm text-muted-foreground">
        تم تسجيل الدخول باسم <strong className="text-foreground">{saved}</strong>
      </p>
      <Drawer>
        <DrawerTrigger render={<Button variant="secondary" />}>تعديل الملف الشخصي</DrawerTrigger>
        <DrawerContent keepMounted>
          <DrawerHeader>
            <DrawerTitle>تعديل الملف الشخصي</DrawerTitle>
            <DrawerDescription>غيّر اسمك من هنا.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <Field>
              <FieldLabel>الاسم</FieldLabel>
              <Input ref={name} fullWidth defaultValue={saved} />
            </Field>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button variant="secondary" />}>إلغاء</DrawerClose>
            <DrawerClose render={<Button />} action={save}>
              {(state) => (state.pending ? "جارٍ الحفظ…" : "حفظ التغييرات")}
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

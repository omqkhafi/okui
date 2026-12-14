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

// A drawer opened inside another joins its stack. Escape and a press outside affect the topmost one,
// closing a parent closes its children, and the parent steps back as the child rises.
export default function DrawerNestedExample() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary" />}>الحساب</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>الحساب</DrawerTitle>
          <DrawerDescription>أدِر طريقة تسجيل دخولك.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <dl className="m-0 flex flex-col divide-y divide-border text-sm">
            <div className="flex justify-between py-2">
              <dt className="text-muted-foreground">البريد</dt>
              <dd className="m-0">sara@example.com</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-muted-foreground">كلمة المرور</dt>
              <dd className="m-0">غُيّرت قبل ٣ أشهر</dd>
            </div>
          </dl>
        </DrawerBody>
        <DrawerFooter>
          <Drawer>
            <DrawerTrigger render={<Button variant="secondary" />}>تغيير كلمة المرور</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>تغيير كلمة المرور</DrawerTitle>
                <DrawerDescription>استخدم ١٢ حرفًا على الأقل.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <Field>
                  <FieldLabel>كلمة المرور الجديدة</FieldLabel>
                  <Input type="password" fullWidth />
                </Field>
              </DrawerBody>
              <DrawerFooter>
                <DrawerClose render={<Button />}>تحديث</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
          <DrawerClose render={<Button />}>تم</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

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
      <DrawerTrigger render={<Button variant="secondary" />}>Account</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Account</DrawerTitle>
          <DrawerDescription>Manage how you sign in.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <dl className="m-0 flex flex-col divide-y divide-border text-sm">
            <div className="flex justify-between py-2">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="m-0">hollis@example.com</dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-muted-foreground">Password</dt>
              <dd className="m-0">Changed 3 months ago</dd>
            </div>
          </dl>
        </DrawerBody>
        <DrawerFooter>
          <Drawer>
            <DrawerTrigger render={<Button variant="secondary" />}>Change password</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Change password</DrawerTitle>
                <DrawerDescription>Use at least 12 characters.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <Field>
                  <FieldLabel>New password</FieldLabel>
                  <Input type="password" fullWidth />
                </Field>
              </DrawerBody>
              <DrawerFooter>
                <DrawerClose render={<Button />}>Update</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

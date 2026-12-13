import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { Textarea } from "@/components/okui/textarea";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOutlet,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

const messages = [
  { from: "منى", text: "عادت النماذج من المطبعة." },
  { from: "خالد", text: "غداء يوم الخميس؟" },
  { from: "ريم", text: "رفعتُ إصلاح نسخة الإصدار." },
];

// A `DrawerOutlet` makes the element around the page follow the sheet's progress: by default it
// scales back and takes the theme's surface corners, and goes back as the sheet closes. `keyframes`
// change what it does, from collapsed to fully expanded.
export default function DrawerOutletExample() {
  return (
    <Drawer>
      <DrawerOutlet className="w-full max-w-sm rounded-(--ok-radius-surface) border border-border p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-medium">الوارد</span>
          <DrawerTrigger render={<Button size="sm" />}>كتابة</DrawerTrigger>
        </div>
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0 text-sm">
          {messages.map((message) => (
            <li key={message.from} className="flex flex-col gap-0.5 py-2">
              <span className="font-medium">{message.from}</span>
              <span className="text-muted-foreground">{message.text}</span>
            </li>
          ))}
        </ul>
      </DrawerOutlet>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>رسالة جديدة</DrawerTitle>
          <DrawerDescription>اكتب ملاحظة سريعة للفريق.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="flex flex-col gap-3">
          <Field>
            <FieldLabel>إلى</FieldLabel>
            <Input fullWidth defaultValue="فريق التصميم" />
          </Field>
          <Field>
            <FieldLabel>الرسالة</FieldLabel>
            <Textarea fullWidth placeholder="ما الجديد؟" />
          </Field>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>إرسال</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

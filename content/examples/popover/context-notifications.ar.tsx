import { Notification01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

const items = [
  { text: "علّقت نورة على خارطة الربع الثالث", time: "قبل 5 دقائق" },
  { text: "دعاك سلطان إلى فريق المنصة", time: "قبل ساعة" },
  { text: "ملف التصدير جاهز", time: "أمس" },
];

// An icon-only bell that opens a short list. The trigger has an aria-label, the panel is named by its
// title, and showClose gives a pointer user a button beside Escape.
export default function PopoverContextNotificationsExample() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="icon" aria-label="الإشعارات" />}>
        <Icon icon={Notification01Icon} />
      </PopoverTrigger>
      <PopoverContent align="end" showClose arrow className="w-80">
        <PopoverHeader>
          <PopoverTitle>الإشعارات</PopoverTitle>
          <PopoverDescription>لديك ثلاثة إشعارات جديدة.</PopoverDescription>
        </PopoverHeader>
        <ul className="flex flex-col divide-y text-sm">
          {items.map((item) => (
            <li key={item.text} className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
              <span>{item.text}</span>
              <span className="text-xs text-muted-foreground">{item.time}</span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

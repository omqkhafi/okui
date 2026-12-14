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
import { BellIcon } from "@/lib/okui/icons/bell";

const items = [
  { text: "Inès commented on Q3 roadmap", time: "5 minutes ago" },
  { text: "Kofi invited you to Platform", time: "1 hour ago" },
  { text: "Your export is ready", time: "Yesterday" },
];

// An icon-only bell that opens a short list. The trigger has an aria-label, the panel is named by its
// title, and showClose gives a pointer user a button beside Escape.
export default function PopoverContextNotificationsExample() {
  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="secondary" size="icon" aria-label="Notifications" />}
      >
        <Icon icon={BellIcon} />
      </PopoverTrigger>
      <PopoverContent align="end" showClose arrow className="w-80">
        <PopoverHeader>
          <PopoverTitle>Notifications</PopoverTitle>
          <PopoverDescription>You have three new ones.</PopoverDescription>
        </PopoverHeader>
        <ul className="flex flex-col divide-y divide-border text-sm">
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

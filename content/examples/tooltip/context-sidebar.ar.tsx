import {
  Calendar01Icon,
  Folder01Icon,
  Home01Icon,
  Mail01Icon,
  Settings02Icon,
} from "@hugeicons/core-free-icons";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Separator } from "@/components/okui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

const items = [
  { icon: Home01Icon, label: "الرئيسية", current: false },
  { icon: Mail01Icon, label: "البريد الوارد، 3 غير مقروءة", current: true },
  { icon: Calendar01Icon, label: "التقويم", current: false },
  { icon: Folder01Icon, label: "الملفات", current: false },
];

// A collapsed navigation rail: only icons, so each one is named by its tooltip. The tooltip opens
// on `inline-end`, the side of the page the content is on, in either direction.
export default function TooltipContextSidebarExample() {
  return (
    <div className="flex w-full max-w-md gap-4">
      <nav
        aria-label="التنقل الرئيسي"
        className="flex w-14 shrink-0 flex-col items-center gap-1 rounded-(--ok-radius-surface) border p-2"
      >
        {items.map((item) => (
          <Tooltip key={item.label} type="label">
            <TooltipTrigger
              render={
                <Button
                  size="icon"
                  variant={item.current ? "secondary" : "ghost"}
                  aria-current={item.current ? "page" : undefined}
                />
              }
            >
              <Icon icon={item.icon} />
            </TooltipTrigger>
            <TooltipContent side="inline-end">{item.label}</TooltipContent>
          </Tooltip>
        ))}
        <Separator className="my-1" />
        <Tooltip type="label">
          <TooltipTrigger render={<Button size="icon" variant="ghost" />}>
            <Icon icon={Settings02Icon} />
          </TooltipTrigger>
          <TooltipContent side="inline-end">الإعدادات</TooltipContent>
        </Tooltip>
      </nav>
      <div className="flex flex-1 flex-col gap-2 py-1">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium">البريد الوارد</h3>
          <Badge variant="secondary">3</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          مرّر المؤشر على أيقونة أو ركّز عليها لترى وجهتها. الأسماء هي التلميحات، فاجعلها قصيرة.
        </p>
      </div>
    </div>
  );
}

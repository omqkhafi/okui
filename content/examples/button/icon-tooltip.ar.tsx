import { Settings02Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

export default function ButtonIconTooltipExample() {
  return (
    <div className="flex justify-center py-8">
      <Tooltip>
        <TooltipTrigger render={<Button size="icon" variant="outline" aria-label="الإعدادات" />}>
          <Icon icon={Settings02Icon} />
        </TooltipTrigger>
        <TooltipContent>الإعدادات</TooltipContent>
      </Tooltip>
    </div>
  );
}

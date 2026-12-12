import { Badge } from "@/components/okui/badge";
import { Icon } from "@/components/okui/icon";
import { BellIcon } from "@/lib/okui/icons/bell";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { StarIcon } from "@/lib/okui/icons/star";

// `icon` and `iconEnd` put an icon at either edge, and the padding on that side follows the flow of
// the page. `data-icon` on your own child does the same where you need more control. Icons are
// 12 px. A directional icon flips in an RTL page through Icon. An icon-only badge needs a name.
export default function BadgeIconExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary" icon={<Icon icon={StarIcon} />}>
        Featured
      </Badge>
      <Badge variant="secondary" iconEnd={<Icon icon={ChevronRightIcon} />}>
        Next
      </Badge>
      <Badge variant="secondary">
        <Icon icon={StarIcon} data-icon="inline-start" />
        Own icon
      </Badge>
      <Badge variant="secondary" aria-label="Notifications">
        <Icon icon={BellIcon} />
      </Badge>
    </div>
  );
}

import { ArrowRight01Icon, Notification01Icon, StarIcon } from "@hugeicons/core-free-icons";

import { Badge } from "@/components/okui/badge";
import { Icon } from "@/components/okui/icon";

// `icon` and `iconEnd` put an icon at either edge, and the padding on that side follows the flow of
// the page. `data-icon` on your own child does the same where you need more control. Icons are
// 12 px. A directional icon flips in an RTL page through Icon. An icon-only badge needs a name.
export default function BadgeIconExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary" icon={<Icon icon={StarIcon} />}>
        Featured
      </Badge>
      <Badge variant="secondary" iconEnd={<Icon icon={ArrowRight01Icon} />}>
        Next
      </Badge>
      <Badge variant="secondary">
        <Icon icon={StarIcon} data-icon="inline-start" />
        Own icon
      </Badge>
      <Badge variant="secondary" aria-label="Notifications">
        <Icon icon={Notification01Icon} />
      </Badge>
    </div>
  );
}

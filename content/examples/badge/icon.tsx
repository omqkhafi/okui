import { ArrowRight01Icon, Notification01Icon, StarIcon } from "@hugeicons/core-free-icons";

import { Badge } from "@/components/okui/badge";
import { Icon } from "@/components/okui/icon";

// `data-icon` marks the side, and the padding on that side follows the flow of the page. Icons are
// 12 px. A directional icon flips in an RTL page through Icon. An icon-only badge needs a name.
export default function BadgeIconExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary">
        <Icon icon={StarIcon} data-icon="inline-start" />
        Featured
      </Badge>
      <Badge variant="secondary">
        Next
        <Icon icon={ArrowRight01Icon} data-icon="inline-end" />
      </Badge>
      <Badge variant="secondary" aria-label="Notifications">
        <Icon icon={Notification01Icon} />
      </Badge>
    </div>
  );
}

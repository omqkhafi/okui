import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";

import { Badge } from "@/components/okui/badge";
import { Icon } from "@/components/okui/icon";

// `fullWidth` fills the width of the container, for a status banner at the top of a narrow panel.
export default function BadgeFullWidthExample() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Badge fullWidth variant="success">
        <Icon icon={CheckmarkCircle02Icon} data-icon="inline-start" />
        Shipped
      </Badge>
      <Badge fullWidth variant="warning" size="lg">
        Awaiting payment
      </Badge>
      <Badge fullWidth variant="outline">
        Draft
      </Badge>
    </div>
  );
}

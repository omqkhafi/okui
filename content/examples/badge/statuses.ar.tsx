import {
  Alert02Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";

import { Badge } from "@/components/okui/badge";
import { Icon } from "@/components/okui/icon";

// A status says its state in words and in an icon, never in color alone.
export default function BadgeStatusesExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="success">
        <Icon icon={CheckmarkCircle02Icon} data-icon="inline-start" />
        مدفوع
      </Badge>
      <Badge variant="warning">
        <Icon icon={Alert02Icon} data-icon="inline-start" />
        بانتظار المراجعة
      </Badge>
      <Badge variant="info">
        <Icon icon={InformationCircleIcon} data-icon="inline-start" />
        جديد
      </Badge>
      <Badge variant="destructive">
        <Icon icon={Cancel01Icon} data-icon="inline-start" />
        فشل
      </Badge>
    </div>
  );
}

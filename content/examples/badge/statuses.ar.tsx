import { Badge } from "@/components/okui/badge";
import { Icon } from "@/components/okui/icon";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { CloseIcon } from "@/lib/okui/icons/close";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";

// A status says its state in words and in an icon, never in color alone.
export default function BadgeStatusesExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="success">
        <Icon icon={CheckCircleIcon} data-icon="inline-start" />
        مدفوع
      </Badge>
      <Badge variant="warning">
        <Icon icon={AlertIcon} data-icon="inline-start" />
        بانتظار المراجعة
      </Badge>
      <Badge variant="info">
        <Icon icon={InfoCircleIcon} data-icon="inline-start" />
        جديد
      </Badge>
      <Badge variant="destructive">
        <Icon icon={CloseIcon} data-icon="inline-start" />
        فشل
      </Badge>
    </div>
  );
}

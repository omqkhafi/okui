import { Icon } from "@/components/okui/icon";
import { AlertCircleIcon } from "@/lib/okui/icons/alert-circle";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";

// The icon draws with `currentColor`, so it takes the color of the text around it. A text color
// class on the icon or on a parent changes it, and so does a hover state on the parent.
export default function IconColorExample() {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="flex items-center gap-2">
        <Icon icon={InfoCircleIcon} />
        It follows the text around it.
      </p>
      <p className="flex items-center gap-2 text-muted-foreground">
        <Icon icon={InfoCircleIcon} />
        A muted parent makes a muted icon.
      </p>
      <p className="flex items-center gap-2">
        <Icon icon={CheckCircleIcon} className="text-primary" />
        One icon can take its own color.
      </p>
      <p className="flex items-center gap-2 text-destructive">
        <Icon icon={AlertCircleIcon} />
        An error line, in one color.
      </p>
    </div>
  );
}

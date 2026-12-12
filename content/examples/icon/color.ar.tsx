import {
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";

// The icon draws with `currentColor`, so it takes the color of the text around it. A text color
// class on the icon or on a parent changes it, and so does a hover state on the parent.
export default function IconColorExample() {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="flex items-center gap-2">
        <Icon icon={InformationCircleIcon} />
        يتبع النص من حوله.
      </p>
      <p className="flex items-center gap-2 text-muted-foreground">
        <Icon icon={InformationCircleIcon} />
        الأب الخافت يعطي أيقونة خافتة.
      </p>
      <p className="flex items-center gap-2">
        <Icon icon={CheckmarkCircle02Icon} className="text-primary" />
        يمكن لأيقونة واحدة أن تأخذ لونها.
      </p>
      <p className="flex items-center gap-2 text-destructive">
        <Icon icon={AlertCircleIcon} />
        سطر خطأ بلون واحد.
      </p>
    </div>
  );
}

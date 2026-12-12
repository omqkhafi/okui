import { Icon } from "@/components/okui/icon";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";

// A decorative icon sits beside text that already says it, so it is hidden from assistive
// technology. An icon that stands alone carries meaning, so `aria-label` gives it a name and the
// role `img`.
export default function IconLabelledExample() {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <p className="flex items-center gap-2">
        <Icon icon={CheckCircleIcon} className="text-primary" />
        Saved. The text is the name, so the icon is decoration.
      </p>
      <p className="flex items-center gap-2">
        <Icon icon={AlertIcon} className="text-destructive" aria-label="Payment failed" />
        <span className="text-muted-foreground">
          This icon stands alone in its row, so it has a name.
        </span>
      </p>
    </div>
  );
}

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { MailIcon } from "@/lib/okui/icons/mail";

export default function ButtonIconLabelExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>
        <Icon icon={MailIcon} data-icon="inline-start" />
        Send email
      </Button>
      <Button variant="secondary">
        <Icon icon={DownloadIcon} data-icon="inline-start" />
        Download report
      </Button>
      <Button variant="ghost">
        Continue
        <Icon icon={ChevronRightIcon} data-icon="inline-end" />
      </Button>
    </div>
  );
}

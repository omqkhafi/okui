import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { MailIcon } from "@/lib/okui/icons/mail";

// An icon in a Button takes the Button's icon size, so leave `size` out. `data-icon` tells the
// Button which side it is on, so the padding follows. An icon-only Button is named by the Button.
export default function IconInButtonExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>
        <Icon icon={MailIcon} data-icon="inline-start" />
        Send email
      </Button>
      <Button variant="secondary">
        Continue
        <Icon icon={ChevronRightIcon} data-icon="inline-end" />
      </Button>
      <Button size="icon" variant="secondary" aria-label="Download">
        <Icon icon={DownloadIcon} />
      </Button>
    </div>
  );
}

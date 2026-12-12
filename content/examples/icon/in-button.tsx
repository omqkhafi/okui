import { ArrowRight01Icon, Download01Icon, Mail01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

// An icon in a Button takes the Button's icon size, so leave `size` out. `data-icon` tells the
// Button which side it is on, so the padding follows. An icon-only Button is named by the Button.
export default function IconInButtonExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>
        <Icon icon={Mail01Icon} data-icon="inline-start" />
        Send email
      </Button>
      <Button variant="outline">
        Continue
        <Icon icon={ArrowRight01Icon} data-icon="inline-end" />
      </Button>
      <Button size="icon" variant="outline" aria-label="Download">
        <Icon icon={Download01Icon} />
      </Button>
    </div>
  );
}

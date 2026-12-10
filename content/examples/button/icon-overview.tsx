import {
  ArrowRight01Icon,
  FavouriteIcon,
  Mail01Icon,
  Notification01Icon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonIconOverviewExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>
        <Icon icon={Mail01Icon} data-icon="inline-start" />
        Send email
      </Button>
      <Button variant="outline">
        Continue
        <Icon icon={ArrowRight01Icon} data-icon="inline-end" />
      </Button>
      <Button size="icon" variant="secondary" aria-label="Notifications">
        <Icon icon={Notification01Icon} />
      </Button>
      <Button size="icon" variant="ghost" aria-label="Favourite">
        <Icon icon={FavouriteIcon} />
      </Button>
    </div>
  );
}

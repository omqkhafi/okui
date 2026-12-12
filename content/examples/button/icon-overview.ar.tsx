import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { BellIcon } from "@/lib/okui/icons/bell";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { HeartIcon } from "@/lib/okui/icons/heart";
import { MailIcon } from "@/lib/okui/icons/mail";

export default function ButtonIconOverviewExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>
        <Icon icon={MailIcon} data-icon="inline-start" />
        إرسال بريد
      </Button>
      <Button variant="outline">
        متابعة
        <Icon icon={ChevronRightIcon} data-icon="inline-end" />
      </Button>
      <Button size="icon" variant="secondary" aria-label="الإشعارات">
        <Icon icon={BellIcon} />
      </Button>
      <Button size="icon" variant="ghost" aria-label="المفضلة">
        <Icon icon={HeartIcon} />
      </Button>
    </div>
  );
}

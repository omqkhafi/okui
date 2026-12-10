import { Rocket01Icon } from "@hugeicons/core-free-icons";

import { AnnouncementBar } from "@/components/okui/announcement-bar";
import { Icon } from "@/components/okui/icon";

// An icon of your own replaces the one of the tone, and `false` removes it. The badge is a string, or
// any node. An icon is decoration, so the text has to say everything.
export default function AnnouncementBarIconBadgeExample() {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="overflow-hidden rounded-(--ok-radius-surface) border">
        <AnnouncementBar
          dismissible={false}
          messages={[
            {
              id: "launch",
              icon: <Icon icon={Rocket01Icon} />,
              badge: "تجريبي",
              message: "أصبحت سير العمل متاحة للجميع.",
              action: { label: "جرّبها", href: "#beta" },
            },
          ]}
        />
      </div>
      <div className="overflow-hidden rounded-(--ok-radius-surface) border">
        <AnnouncementBar
          tone="warning"
          icon={false}
          dismissible={false}
          messages={[{ id: "plain", message: "هذه الحالة بلا أيقونة." }]}
        />
      </div>
    </div>
  );
}

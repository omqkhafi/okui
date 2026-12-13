import { AnnouncementBar } from "@/components/okui/announcement-bar";
import { Icon } from "@/components/okui/icon";
import { RocketIcon } from "@/lib/okui/icons/rocket";

// An icon of your own replaces the one of the tone, and `false` removes it. The badge is a string, or
// any node. An icon is decoration, so the text has to say everything.
export default function AnnouncementBarIconBadgeExample() {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="overflow-hidden rounded-(--ok-radius-surface) border border-border">
        <AnnouncementBar
          dismissible={false}
          messages={[
            {
              id: "launch",
              icon: <Icon icon={RocketIcon} />,
              badge: "Beta",
              message: "Workflows are open to everyone.",
              action: { label: "Try it", href: "#beta" },
            },
          ]}
        />
      </div>
      <div className="overflow-hidden rounded-(--ok-radius-surface) border border-border">
        <AnnouncementBar
          tone="warning"
          icon={false}
          dismissible={false}
          messages={[{ id: "plain", message: "This tone has no icon." }]}
        />
      </div>
    </div>
  );
}

import { Notification01Icon } from "@hugeicons/core-free-icons";

import { Avatar, AvatarBadge } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Separator } from "@/components/okui/separator";

// An app header. The avatar is a button named by the person, so it is named while the picture
// loads. The notification count is for the eye: the button's own name says how many there are.
export default function AvatarContextHeaderExample() {
  return (
    <header className="flex w-full max-w-lg items-center gap-3 rounded-(--ok-radius-surface) border border-border p-3">
      <h3 className="flex-1 text-sm font-semibold">Dashboard</h3>
      <Button variant="ghost" size="icon" aria-label="Notifications, 3 unread" className="relative">
        <Icon icon={Notification01Icon} />
        <Badge aria-hidden="true" className="absolute -top-1 -end-1">
          3
        </Badge>
      </Button>
      <Separator orientation="vertical" className="h-6" />
      <Avatar name="Ada Lovelace" render={<button type="button" />}>
        <AvatarBadge label="Online" />
      </Avatar>
    </header>
  );
}

import {
  Delete02Icon,
  Folder01Icon,
  InboxIcon,
  SentIcon,
  StarIcon,
} from "@hugeicons/core-free-icons";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

// A count at the end of each row. `ms-auto` pushes it to the inline-end, whichever way the page
// reads. A count is wrapped so it always runs the same way, so "+3" keeps its sign in front.
export default function BadgeContextNavExample() {
  return (
    <nav aria-label="صناديق البريد" className="flex w-full max-w-60 flex-col gap-1">
      <Button variant="secondary" className="justify-start" aria-current="page">
        <Icon icon={InboxIcon} data-icon="inline-start" />
        الوارد
        <Badge className="ms-auto">12</Badge>
      </Button>
      <Button variant="ghost" className="justify-start">
        <Icon icon={StarIcon} data-icon="inline-start" />
        المميّزة
        <Badge variant="secondary" className="ms-auto">
          +3
        </Badge>
      </Button>
      <Button variant="ghost" className="justify-start">
        <Icon icon={SentIcon} data-icon="inline-start" />
        المرسلة
      </Button>
      <Button variant="ghost" className="justify-start">
        <Icon icon={Folder01Icon} data-icon="inline-start" />
        المسودات
        <Badge variant="outline" className="ms-auto">
          2
        </Badge>
      </Button>
      <Button variant="ghost" className="justify-start">
        <Icon icon={Delete02Icon} data-icon="inline-start" />
        المهملات
        <Badge variant="warning" className="ms-auto">
          99+
        </Badge>
      </Button>
    </nav>
  );
}

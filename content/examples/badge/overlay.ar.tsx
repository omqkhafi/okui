import { Notification01Icon } from "@hugeicons/core-free-icons";

import { Badge, BadgeAnchor, BadgeOverlay } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

// A badge on a corner of another element. The sides are `start` and `end`, so they swap in an RTL
// page. The element is named with the count, and the badge itself is left out of the name. A count
// of zero renders nothing, and the corner stays empty.
export default function BadgeOverlayExample() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <BadgeAnchor>
        <Button variant="outline" size="icon" aria-label="الوارد، 5 غير مقروءة">
          <Icon icon={Notification01Icon} />
        </Button>
        <BadgeOverlay>
          <Badge size="sm" variant="destructive" count={5} aria-hidden="true" />
        </BadgeOverlay>
      </BadgeAnchor>
      <BadgeAnchor>
        <Button variant="outline" size="icon" aria-label="الوارد، 120 غير مقروءة">
          <Icon icon={Notification01Icon} />
        </Button>
        <BadgeOverlay placement="top-start">
          <Badge size="sm" variant="destructive" count={120} aria-hidden="true" />
        </BadgeOverlay>
      </BadgeAnchor>
      <BadgeAnchor>
        <Button variant="outline" size="icon" aria-label="الوارد، متصل">
          <Icon icon={Notification01Icon} />
        </Button>
        <BadgeOverlay placement="bottom-end">
          <Badge dot pulse variant="success" aria-hidden="true" />
        </BadgeOverlay>
      </BadgeAnchor>
      <BadgeAnchor>
        <Button variant="outline" size="icon" aria-label="الوارد">
          <Icon icon={Notification01Icon} />
        </Button>
        <BadgeOverlay>
          <Badge size="sm" variant="destructive" count={0} aria-hidden="true" />
        </BadgeOverlay>
      </BadgeAnchor>
    </div>
  );
}

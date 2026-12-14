import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ArrowRightIcon } from "@/lib/okui/icons/arrow-right";

export default function ButtonUseAsLinkExample() {
  return (
    <Button variant="secondary" render={<a href="#link-as-button" />}>
      Read the guide
      <Icon icon={ArrowRightIcon} data-icon="inline-end" />
    </Button>
  );
}

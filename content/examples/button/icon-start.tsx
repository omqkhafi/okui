import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { MailIcon } from "@/lib/okui/icons/mail";

export default function ButtonIconStartExample() {
  return (
    <Button>
      <Icon icon={MailIcon} data-icon="inline-start" />
      Send email
    </Button>
  );
}

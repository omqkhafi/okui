import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { SettingsIcon } from "@/lib/okui/icons/settings";

export default function ButtonIconOnlyExample() {
  return (
    <Button size="icon" aria-label="الإعدادات">
      <Icon icon={SettingsIcon} />
    </Button>
  );
}

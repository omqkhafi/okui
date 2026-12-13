import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";

export default function ButtonSizeIconSmExample() {
  return (
    <Button size="icon-sm" variant="outline" aria-label="إضافة عنصر">
      <Icon icon={AddIcon} />
    </Button>
  );
}

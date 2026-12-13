import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";

export default function ButtonSizeIcon2xlExample() {
  return (
    <Button size="icon-2xl" variant="outline" aria-label="إضافة عنصر">
      <Icon icon={AddIcon} />
    </Button>
  );
}

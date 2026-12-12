import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";

export default function ButtonSizeIconLgExample() {
  return (
    <Button size="icon-lg" variant="outline" aria-label="إضافة عنصر">
      <Icon icon={AddIcon} />
    </Button>
  );
}

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";

export default function ButtonSizeIconXlExample() {
  return (
    <Button size="icon-xl" variant="outline" aria-label="Add item">
      <Icon icon={AddIcon} />
    </Button>
  );
}

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextUnderlineIcon } from "@/lib/okui/icons/text-underline";

export default function ButtonIconToolbarExample() {
  return (
    <ButtonGroup aria-label="نمط النص">
      <Button size="icon" variant="outline" aria-label="عريض">
        <Icon icon={TextBoldIcon} />
      </Button>
      <Button size="icon" variant="outline" aria-label="مائل">
        <Icon icon={TextItalicIcon} />
      </Button>
      <Button size="icon" variant="outline" aria-label="تحته خط">
        <Icon icon={TextUnderlineIcon} />
      </Button>
    </ButtonGroup>
  );
}

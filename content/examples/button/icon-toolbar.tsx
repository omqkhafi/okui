import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextUnderlineIcon } from "@/lib/okui/icons/text-underline";

export default function ButtonIconToolbarExample() {
  return (
    <ButtonGroup aria-label="Text style">
      <Button size="icon" variant="outline" aria-label="Bold">
        <Icon icon={TextBoldIcon} />
      </Button>
      <Button size="icon" variant="outline" aria-label="Italic">
        <Icon icon={TextItalicIcon} />
      </Button>
      <Button size="icon" variant="outline" aria-label="Underline">
        <Icon icon={TextUnderlineIcon} />
      </Button>
    </ButtonGroup>
  );
}

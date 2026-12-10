import { TextBoldIcon, TextItalicIcon, TextUnderlineIcon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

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

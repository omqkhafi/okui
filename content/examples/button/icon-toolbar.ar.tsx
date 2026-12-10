import { TextBoldIcon, TextItalicIcon, TextUnderlineIcon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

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

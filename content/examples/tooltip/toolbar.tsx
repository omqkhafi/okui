import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { TextUnderlineIcon } from "@/lib/okui/icons/text-underline";

const formats = [
  { icon: TextBoldIcon, label: "Bold" },
  { icon: TextItalicIcon, label: "Italic" },
  { icon: TextUnderlineIcon, label: "Underline" },
];

// Once one tooltip is open, or closed a moment ago, the next opens at once and gets `data-instant`,
// which skips its animation: moving along the row reads as one tooltip that follows the pointer.
export default function TooltipToolbarExample() {
  return (
    <ButtonGroup aria-label="Formatting">
      {formats.map(({ icon, label }) => (
        <Tooltip key={label} type="label">
          <TooltipTrigger render={<Button size="icon" variant="secondary" />}>
            <Icon icon={icon} />
          </TooltipTrigger>
          <TooltipContent>{label}</TooltipContent>
        </Tooltip>
      ))}
    </ButtonGroup>
  );
}

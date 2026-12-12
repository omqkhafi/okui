import { Icon } from "@/components/okui/icon";
import { AiSearchIcon } from "@/lib/okui/icons/ai-search";
import { CalendarIcon } from "@/lib/okui/icons/calendar";
import { LinkIcon } from "@/lib/okui/icons/link";

// The five styles come from one drawing by rule. A body, such as the calendar, is filled; a
// line-only icon, such as the link, grows heavier instead.
const variants = ["stroke", "twotone", "duotone", "solid", "bulk"] as const;

export default function IconVariantExample() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-8">
      {variants.map((variant) => (
        <figure key={variant} className="flex flex-col items-center gap-3">
          <Icon icon={CalendarIcon} variant={variant} size={40} />
          <Icon icon={LinkIcon} variant={variant} size={40} />
          <Icon icon={AiSearchIcon} variant={variant} size={40} />
          <figcaption className="text-xs text-muted-foreground">{variant}</figcaption>
        </figure>
      ))}
    </div>
  );
}

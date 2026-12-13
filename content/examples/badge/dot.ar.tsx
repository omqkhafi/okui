import { Badge } from "@/components/okui/badge";

// `dot` is a mark before the text, in the tone of the badge. `pulse` adds a ring for a live state,
// and it stills under reduced motion. A dot with no text is the whole badge, so it needs a name.
export default function BadgeDotExample() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge dot variant="success" appearance="soft">
          متصل
        </Badge>
        <Badge dot pulse variant="info" appearance="soft">
          جارٍ المزامنة
        </Badge>
        <Badge dot variant="warning" appearance="soft">
          متأخر
        </Badge>
        <Badge dot variant="destructive" appearance="soft">
          متوقف
        </Badge>
        <Badge dot variant="secondary">
          مؤرشف
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Badge dot variant="success" aria-label="متصل" />
        <Badge dot pulse variant="warning" aria-label="متأخر" />
        <Badge dot variant="destructive" aria-label="متوقف" size="lg" />
        <Badge dot pulse variant="info" aria-label="جارٍ المزامنة" size="xl" />
      </div>
    </div>
  );
}

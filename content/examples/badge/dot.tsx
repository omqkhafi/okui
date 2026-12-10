import { Badge } from "@/components/okui/badge";

// `dot` is a mark before the text, in the tone of the badge. `pulse` adds a ring for a live state,
// and it stills under reduced motion. A dot with no text is the whole badge, so it needs a name.
export default function BadgeDotExample() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge dot variant="success" look="soft">
          Online
        </Badge>
        <Badge dot pulse variant="info" look="soft">
          Syncing
        </Badge>
        <Badge dot variant="warning" look="soft">
          Delayed
        </Badge>
        <Badge dot variant="destructive" look="soft">
          Down
        </Badge>
        <Badge dot variant="secondary">
          Archived
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Badge dot variant="success" aria-label="Online" />
        <Badge dot pulse variant="warning" aria-label="Delayed" />
        <Badge dot variant="destructive" aria-label="Down" size="lg" />
        <Badge dot pulse variant="info" aria-label="Syncing" size="xl" />
      </div>
    </div>
  );
}

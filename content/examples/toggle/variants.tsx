import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { BookmarkIcon } from "@/lib/okui/icons/bookmark";
import { HeartIcon } from "@/lib/okui/icons/heart";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Each row is one variant, off and on. Off is quiet ink; on is full ink on a fill, and `solid` takes
// the primary color.
export default function ToggleVariantsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-3">
      {(["default", "soft", "solid"] as const).map((variant) => (
        <div key={variant} className="flex items-center gap-2">
          <code className="w-16 text-sm text-muted-foreground">{variant}</code>
          <Toggle
            onPressedChange={(value) => outcome(value, variant)} // @outcome
            variant={variant}
          >
            <Icon icon={BookmarkIcon} />
            Save
          </Toggle>
          <Toggle
            onPressedChange={(value) => outcome(value, variant)} // @outcome
            variant={variant}
            defaultPressed
            className="data-pressed:[&_svg]:fill-current"
          >
            <Icon icon={HeartIcon} />
            Like
          </Toggle>
        </div>
      ))}
    </div>
  );
}

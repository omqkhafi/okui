import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { BellIcon } from "@/lib/okui/icons/bell";
import { BookmarkIcon } from "@/lib/okui/icons/bookmark";
import { HeartIcon } from "@/lib/okui/icons/heart";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Each toggle keeps one name in both states; a screen reader says whether it is pressed.
export default function ToggleOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Design tokens guide</CardTitle>
        <CardDescription>Updated yesterday by Sara.</CardDescription>
      </CardHeader>
      <CardFooter className="justify-between gap-2">
        <div className="flex items-center gap-1">
          <Toggle
            onPressedChange={(value) => outcome(value, "Favorite")} // @outcome
            aria-label="Favorite"
            defaultPressed
            className="data-pressed:[&_svg]:fill-current"
          >
            <Icon icon={HeartIcon} />
          </Toggle>
          <Toggle
            onPressedChange={(value) => outcome(value, "Bookmark")} // @outcome
            aria-label="Bookmark"
            className="data-pressed:[&_svg]:fill-current"
          >
            <Icon icon={BookmarkIcon} />
          </Toggle>
        </div>
        <Toggle
          onPressedChange={(value) => outcome(value, "Notify me")} // @outcome
          size="sm"
        >
          <Icon icon={BellIcon} />
          Notify me
        </Toggle>
      </CardFooter>
    </Card>
  );
}

import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { BookmarkIcon } from "@/lib/okui/icons/bookmark";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function ToggleContextCardExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>رموز التصميم</CardTitle>
        <CardDescription>الألوان والمسافات ونصف القطر في مكان واحد.</CardDescription>
        <CardAction>
          <Toggle
            onPressedChange={outcome} // @outcome
            size="sm"
            aria-label="احفظه لاحقًا"
            className="data-pressed:[&_svg]:fill-current"
          >
            <Icon icon={BookmarkIcon} />
          </Toggle>
        </CardAction>
      </CardHeader>
    </Card>
  );
}

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Textarea } from "@/components/okui/textarea";
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/okui/toolbar";
import { LinkIcon } from "@/lib/okui/icons/link";
import { ListIcon } from "@/lib/okui/icons/list";
import { TextBoldIcon } from "@/lib/okui/icons/text-bold";
import { TextItalicIcon } from "@/lib/okui/icons/text-italic";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A bar with no box of its own (`surface="bare"`) sits in a card's header and fills its width; the
// first control after the push gets `ms-auto`, which sends it to the end of the bar in both directions.
export default function ToolbarCardExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="border-b border-border">
        <Toolbar surface="bare" fullWidth aria-label="Note formatting">
          <ToolbarToggleGroup multiple aria-label="Text style">
            <ToolbarToggleItem value="bold" aria-label="Bold">
              <Icon icon={TextBoldIcon} />
            </ToolbarToggleItem>
            <ToolbarToggleItem value="italic" aria-label="Italic">
              <Icon icon={TextItalicIcon} />
            </ToolbarToggleItem>
          </ToolbarToggleGroup>
          <ToolbarSeparator />
          <ToolbarButton icon aria-label="Bulleted list">
            <Icon icon={ListIcon} />
          </ToolbarButton>
          <ToolbarButton icon aria-label="Insert link" className="ms-auto">
            <Icon icon={LinkIcon} />
          </ToolbarButton>
        </Toolbar>
      </CardHeader>
      <CardContent>
        <Textarea aria-label="Note" placeholder="Write a note" rows={4} fullWidth />
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          onClick={() => outcome("saved", "Note")} // @outcome
        >
          Save
        </Button>
      </CardFooter>
    </Card>
  );
}

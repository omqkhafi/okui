import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTitle,
  CollapsibleTrigger,
} from "@/components/okui/collapsible";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// In a Card: the common options show, and the rest wait in a plain collapsible.
export default function CollapsibleSettingsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Choose what reaches you.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Label>
          <Switch
            onCheckedChange={(value) => outcome(value, "switch")} // @outcome
            defaultChecked
          />
          Email
        </Label>
        <Label>
          <Switch
            onCheckedChange={(value) => outcome(value, "switch 2")} // @outcome
          />
          Push
        </Label>
        <Collapsible
          onOpenChange={(value) => outcome(value, "collapsible")} // @outcome
        >
          <CollapsibleTrigger>
            <CollapsibleTitle>Advanced</CollapsibleTitle>
          </CollapsibleTrigger>
          <CollapsiblePanel>
            <div className="flex flex-col gap-3">
              <Label>
                <Switch
                  onCheckedChange={(value) => outcome(value, "switch 3")} // @outcome
                />
                Weekly digest
              </Label>
              <Label>
                <Switch
                  onCheckedChange={(value) => outcome(value, "switch 4")} // @outcome
                  defaultChecked
                />
                Security alerts
              </Label>
            </div>
          </CollapsiblePanel>
        </Collapsible>
      </CardContent>
    </Card>
  );
}

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTitle,
  CollapsibleTrigger,
} from "@/components/okui/collapsible";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";

// In a Card: the common options show, and the rest wait in a plain collapsible.
export default function CollapsibleSettingsExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Choose what reaches you.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Label>
          <Switch defaultChecked />
          Email
        </Label>
        <Label>
          <Switch />
          Push
        </Label>
        <Collapsible>
          <CollapsibleTrigger>
            <CollapsibleTitle>Advanced</CollapsibleTitle>
          </CollapsibleTrigger>
          <CollapsiblePanel>
            <div className="flex flex-col gap-3">
              <Label>
                <Switch />
                Weekly digest
              </Label>
              <Label>
                <Switch defaultChecked />
                Security alerts
              </Label>
            </div>
          </CollapsiblePanel>
        </Collapsible>
      </CardContent>
    </Card>
  );
}

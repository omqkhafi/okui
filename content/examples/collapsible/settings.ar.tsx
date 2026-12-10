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
        <CardTitle>الإشعارات</CardTitle>
        <CardDescription>اختر ما يصل إليك.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Label>
          <Switch
            onCheckedChange={(value) => outcome(value, "switch")} // @outcome
            defaultChecked
          />
          البريد
        </Label>
        <Label>
          <Switch
            onCheckedChange={(value) => outcome(value, "switch 2")} // @outcome
          />
          الإشعارات الفورية
        </Label>
        <Collapsible
          onOpenChange={(value) => outcome(value, "collapsible")} // @outcome
        >
          <CollapsibleTrigger>
            <CollapsibleTitle>متقدم</CollapsibleTitle>
          </CollapsibleTrigger>
          <CollapsiblePanel>
            <div className="flex flex-col gap-3">
              <Label>
                <Switch
                  onCheckedChange={(value) => outcome(value, "switch 3")} // @outcome
                />
                الملخص الأسبوعي
              </Label>
              <Label>
                <Switch
                  onCheckedChange={(value) => outcome(value, "switch 4")} // @outcome
                  defaultChecked
                />
                تنبيهات الأمان
              </Label>
            </div>
          </CollapsiblePanel>
        </Collapsible>
      </CardContent>
    </Card>
  );
}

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
        <CardTitle>الإشعارات</CardTitle>
        <CardDescription>اختر ما يصل إليك.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Label>
          <Switch defaultChecked />
          البريد
        </Label>
        <Label>
          <Switch />
          الإشعارات الفورية
        </Label>
        <Collapsible>
          <CollapsibleTrigger>
            <CollapsibleTitle>متقدم</CollapsibleTitle>
          </CollapsibleTrigger>
          <CollapsiblePanel>
            <div className="flex flex-col gap-3">
              <Label>
                <Switch />
                الملخص الأسبوعي
              </Label>
              <Label>
                <Switch defaultChecked />
                تنبيهات الأمان
              </Label>
            </div>
          </CollapsiblePanel>
        </Collapsible>
      </CardContent>
    </Card>
  );
}

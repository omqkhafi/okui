import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/okui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// In a Card, with the default look: the lines between items are all the accordion adds.
export default function AccordionSettingsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>التفضيلات</CardTitle>
        <CardDescription>افتح مجموعة لتغييرها.</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion
          onValueChange={(value) => outcome(value, "accordion")} // @outcome
          multiple
          defaultValue={["email"]}
        >
          <AccordionItem value="email">
            <AccordionHeader>
              <AccordionTrigger>البريد</AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>
              <div className="flex flex-col gap-3">
                <Label>
                  <Switch
                    onCheckedChange={(value) => outcome(value, "switch")} // @outcome
                    defaultChecked
                  />
                  تحديثات المنتج
                </Label>
                <Label>
                  <Switch
                    onCheckedChange={(value) => outcome(value, "switch 2")} // @outcome
                  />
                  الملخص الأسبوعي
                </Label>
              </div>
            </AccordionPanel>
          </AccordionItem>
          <AccordionItem value="push">
            <AccordionHeader>
              <AccordionTrigger>الإشعارات الفورية</AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>
              <Label>
                <Switch
                  onCheckedChange={(value) => outcome(value, "switch 3")} // @outcome
                />
                الإشارات
              </Label>
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}

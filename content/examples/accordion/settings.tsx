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

// In a Card, with the default look: the lines between items are all the accordion adds.
export default function AccordionSettingsExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Preferences</CardTitle>
        <CardDescription>Open a group to change it.</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion multiple defaultValue={["email"]}>
          <AccordionItem value="email">
            <AccordionHeader>
              <AccordionTrigger>Email</AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>
              <div className="flex flex-col gap-3">
                <Label>
                  <Switch defaultChecked />
                  Product updates
                </Label>
                <Label>
                  <Switch />
                  Weekly digest
                </Label>
              </div>
            </AccordionPanel>
          </AccordionItem>
          <AccordionItem value="push">
            <AccordionHeader>
              <AccordionTrigger>Push</AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>
              <Label>
                <Switch />
                Mentions
              </Label>
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}

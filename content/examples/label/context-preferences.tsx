import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Label } from "@/components/okui/label";
import { Separator } from "@/components/okui/separator";
import { Switch } from "@/components/okui/switch";

// Each row is one label around one switch, so the whole row is the target.
export default function LabelContextPreferencesExample() {
  return (
    <Card className="w-full max-w-md">
      <form>
        <CardHeader>
          <CardTitle as="h3">Notifications</CardTitle>
          <CardDescription>Choose what reaches your inbox.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 py-(--card-spacing)">
          <Label className="w-full justify-between">
            Comments and mentions
            <Switch name="mentions" defaultChecked />
          </Label>
          <Separator />
          <Label className="w-full justify-between">
            Weekly summary
            <Switch name="summary" defaultChecked />
          </Label>
          <Separator />
          <Label className="w-full justify-between">
            Product announcements
            <Switch name="announcements" />
          </Label>
        </CardContent>
        <CardFooter>
          <Button type="submit">Save preferences</Button>
        </CardFooter>
      </form>
    </Card>
  );
}

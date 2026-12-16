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
import { useOutcome } from "@/docs/outcome"; // @outcome

// Each row is one label around one switch, so the whole row is the target.
export default function LabelContextPreferencesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-md">
      <form>
        <CardHeader>
          <CardTitle as="h3">الإشعارات</CardTitle>
          <CardDescription>اختر ما يصل إلى بريدك.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 py-(--ok-card-spacing)">
          <Label className="w-full justify-between">
            التعليقات والإشارات
            <Switch
              onCheckedChange={(value) => outcome(value, "mentions")} // @outcome
              name="mentions"
              defaultChecked
            />
          </Label>
          <Separator />
          <Label className="w-full justify-between">
            الملخص الأسبوعي
            <Switch
              onCheckedChange={(value) => outcome(value, "summary")} // @outcome
              name="summary"
              defaultChecked
            />
          </Label>
          <Separator />
          <Label className="w-full justify-between">
            إعلانات المنتج
            <Switch
              onCheckedChange={(value) => outcome(value, "announcements")} // @outcome
              name="announcements"
            />
          </Label>
        </CardContent>
        <CardFooter>
          <Button type="submit">حفظ التفضيلات</Button>
        </CardFooter>
      </form>
    </Card>
  );
}

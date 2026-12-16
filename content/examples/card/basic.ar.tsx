import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

// Every part is optional. The spacing is `--ok-card-spacing`.
export default function CardBasicExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>تحديث المشروع</CardTitle>
        <CardDescription>ما تغيّر هذا الأسبوع.</CardDescription>
      </CardHeader>
      <CardContent>اكتملت ثلاث مهام وتنتظر مهمتان المراجعة.</CardContent>
      <CardFooter>
        <Button size="sm">فتح</Button>
      </CardFooter>
    </Card>
  );
}

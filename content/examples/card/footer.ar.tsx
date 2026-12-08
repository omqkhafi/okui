import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";

// The footer is a row in the direction of the page: the first button is at the inline-start.
export default function CardFooterExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>تحديث المشروع</CardTitle>
      </CardHeader>
      <CardContent>اكتملت ثلاث مهام وتنتظر مهمتان المراجعة.</CardContent>
      <CardFooter className="justify-between">
        <Button variant="ghost" size="sm">
          إلغاء
        </Button>
        <Button size="sm">حفظ</Button>
      </CardFooter>
    </Card>
  );
}

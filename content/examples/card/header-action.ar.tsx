import { Button } from "@/components/okui/button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

// The action is at the inline-end of the header, in either direction of the page.
export default function CardHeaderActionExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>تحديث المشروع</CardTitle>
        <CardDescription>ما تغيّر هذا الأسبوع.</CardDescription>
        <CardAction>
          <Button size="sm" variant="secondary">
            تعديل
          </Button>
        </CardAction>
      </CardHeader>
    </Card>
  );
}

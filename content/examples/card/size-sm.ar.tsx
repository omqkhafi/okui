import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

// `sm` spaces the parts by 16 px: the same `--ok-card-spacing`, with a smaller value.
export default function CardSizeSmExample() {
  return (
    <Card size="sm" className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>تحديث المشروع</CardTitle>
        <CardDescription>ما تغيّر هذا الأسبوع.</CardDescription>
      </CardHeader>
      <CardContent>اكتملت ثلاث مهام وتنتظر مهمتان المراجعة.</CardContent>
    </Card>
  );
}

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

// `muted` is a quiet fill with no edge, for a card on a busy surface.
export default function CardVariantMutedExample() {
  return (
    <Card variant="muted" className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>تحديث المشروع</CardTitle>
        <CardDescription>ما تغيّر هذا الأسبوع.</CardDescription>
      </CardHeader>
      <CardContent>اكتملت ثلاث مهام وتنتظر مهمتان المراجعة.</CardContent>
    </Card>
  );
}

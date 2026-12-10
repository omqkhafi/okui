import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

// The default card has an edge and sits on the page as its own surface.
export default function CardVariantDefaultExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>تحديث المشروع</CardTitle>
        <CardDescription>ما تغيّر هذا الأسبوع.</CardDescription>
      </CardHeader>
      <CardContent>أُنجزت ثلاث مهام ونُقلت مهمتان إلى الأسبوع القادم.</CardContent>
    </Card>
  );
}

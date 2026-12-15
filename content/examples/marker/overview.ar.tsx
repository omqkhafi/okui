import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Marker } from "@/components/okui/marker";

// لا كلمات للعلامة من عندها: ما تقوله هو لك، بلغة الصفحة.
export default function MarkerOverviewExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>ثلاثة أشكال</CardTitle>
        <CardDescription>ملاحظة هادئة، وملاحظة على خلفية ناعمة، وفاصل فيه كلمات.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Marker>انتقلت إلى أطلس الكبير</Marker>
        <Marker variant="soft">رسائل جديدة</Marker>
        <Marker variant="separator">اليوم</Marker>
      </CardContent>
    </Card>
  );
}

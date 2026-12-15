import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Marker } from "@/components/okui/marker";
import { AlertCircleIcon } from "@/lib/okui/icons/alert-circle";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";

// يقبل `icon` أيقونة OKUI أو عنصرًا من عندك. ويضع `align` السطر في البداية أو الوسط أو النهاية.
export default function MarkerTonesExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>النبرة والأيقونة</CardTitle>
        <CardDescription>
          تلوّن `tone` الأيقونة وحدها. وتبقى الكلمات هي التي تقول المعنى، فلا يكون اللون هو العلامة.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Marker icon={CheckCircleIcon} tone="success" align="start">
          تمت المزامنة قبل 3 دقائق
        </Marker>
        <Marker icon={InfoCircleIcon} tone="warning" variant="soft">
          راجع الملفات المشتركة قبل أن تتابع
        </Marker>
        <Marker icon={AlertCircleIcon} tone="destructive" align="end">
          فشل آخر استدعاء للأداة
        </Marker>
      </CardContent>
    </Card>
  );
}

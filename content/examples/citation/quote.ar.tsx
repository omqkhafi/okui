import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Citation, type CitationSource } from "@/components/okui/citation";

const SOURCES: CitationSource[] = [
  {
    url: "https://archaeology.example.net/food",
    title: "آثار الطعام",
    quote:
      "كانت أوعية العسل التي وُجدت في مقابر الفراعنة أقدم من ثلاثة آلاف عام، وما زالت صالحة للأكل.",
  },
];

// تعرض البطاقة المقطع اقتباسًا، ويفتح الرابط الصفحة وقد وُسم فيها.
export default function CitationQuoteExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>المقطع خلف الادعاء</CardTitle>
        <CardDescription>
          أعطِ المصدر `quote` فتعرضه البطاقة كلمة بكلمة. ويحمل الرابط جزءًا نصيًّا، فتفتح الصفحة والمقطع
          موسوم فيها.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm leading-7">
        <p>
          بقي العسل الذي وُجد في مقابر مصر صالحًا للأكل بعد آلاف السنين.
          <Citation sources={SOURCES} />
        </p>
      </CardContent>
    </Card>
  );
}

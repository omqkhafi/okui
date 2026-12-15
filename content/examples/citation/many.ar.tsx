import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Citation, type CitationSource } from "@/components/okui/citation";

const SOURCES: CitationSource[] = [
  {
    url: "https://www.honey-science.example/why-honey-never-spoils",
    title: "لماذا لا يفسد العسل",
    description: "قلة الماء والحموضة تمنعان الميكروبات من النمو فيه.",
  },
  {
    url: "https://bees.example.org/honey",
    title: "النحل والعسل الذي يصنعه",
    description: "تصنع العاملة في حياتها نحو جزء من اثني عشر من الملعقة الصغيرة.",
  },
  {
    url: "https://archaeology.example.net/food",
    title: "آثار الطعام",
    description: "تُظهر الجرار المغلقة من المقابر أن العسل يبقى آمنًا آلاف السنين.",
  },
  { url: "https://bees.example.org/honey", title: "النحل والعسل الذي يصنعه" },
];

// يعرض الزر أول موقع وكم غيره. ومرّر `label` لتكتب رقمًا بدلًا منه.
export default function CitationManyExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>عدة مصادر</CardTitle>
        <CardDescription>
          حين يسند الادعاءَ أكثرُ من مصدر يقول الزر ذلك بـ +2، وتسردها البطاقة كلها. والعنوان نفسه
          مرتين يُسرد مرة.
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm leading-7">
        <p>
          لا يفسد العسل إذا أُغلق وحُفظ جافًّا، وقد وُجدت جرار في مقابر قديمة وكان ما فيها صالحًا للأكل.
          <Citation sources={SOURCES} />
        </p>
      </CardContent>
    </Card>
  );
}

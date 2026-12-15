import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Citation } from "@/components/okui/citation";

// ضعه بعد الادعاء الذي يسنده مباشرة، داخل النص. وتسرد البطاقة كل مصدر بعنوانه وموقعه وسطر مما يقوله.
export default function CitationOverviewExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>إجابة بمصادرها</CardTitle>
        <CardDescription>
          ضع المؤشر على مصدر، أو اضغطه، لترى الصفحة التي وراء الادعاء.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm leading-7">
        <p>
          لا يفسد العسل إذا أُغلق وحُفظ جافًّا، وقد وُجدت جرار في مقابر قديمة وكان ما فيها صالحًا للأكل.
          <Citation
            sources={[
              {
                url: "https://www.honey-science.example/why-honey-never-spoils",
                title: "لماذا لا يفسد العسل",
                description: "قلة الماء والحموضة تمنعان الميكروبات من النمو فيه.",
              },
            ]}
          />
        </p>
        <p>
          تحتاج نحلة عاملة إلى عمرها كله لتصنع ملعقة صغيرة واحدة، وتزور نحو مليوني زهرة لكل كيلو.
          <Citation
            sources={[
              {
                url: "https://bees.example.org/honey",
                title: "النحل والعسل الذي يصنعه",
                description: "تصنع العاملة في حياتها نحو جزء من اثني عشر من الملعقة الصغيرة.",
              },
            ]}
          />
        </p>
      </CardContent>
    </Card>
  );
}

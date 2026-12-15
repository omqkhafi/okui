import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Reasoning } from "@/components/okui/reasoning";

// لا شيء يُفتح قبل أن يوجد نص. والقارئ الذي يفتح سطرًا أو يطويه يبقى اختياره.
export default function ReasoningStatesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>الحالات</CardTitle>
        <CardDescription>ما يعرضه السطر في كل خطوة، مع بقاء اختيار القارئ.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {[
          ["لا نص بعد", <Reasoning key="a" running />],
          [
            "يفكّر، مع نص",
            <Reasoning key="b" running>
              مقارنة الخيارين بما تحتاجه الصفحة.
            </Reasoning>,
          ],
          [
            "انتهى، مع الزمن",
            <Reasoning key="c" duration={12}>
              مقارنة الخيارين بما تحتاجه الصفحة.
            </Reasoning>,
          ],
          [
            "انتهى، زمن طويل",
            <Reasoning key="d" duration={75}>
              مقارنة الخيارين بما تحتاجه الصفحة.
            </Reasoning>,
          ],
          ["انتهى، بلا زمن", <Reasoning key="e">مقارنة الخيارين بما تحتاجه الصفحة.</Reasoning>],
        ].map(([label, node]) => (
          <div key={String(label)} className="flex flex-col gap-1">
            <p className="text-xs text-muted-foreground">{label}</p>
            {node}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

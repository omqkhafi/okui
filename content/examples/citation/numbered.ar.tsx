import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Citation } from "@/components/okui/citation";

// والبطاقة واسم الزر لقارئ الشاشة هما نفسهما، أيًّا كان `label`.
export default function CitationNumberedExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>مرقّمة</CardTitle>
        <CardDescription>يكتب `label` رقمًا على الزر، لإجابة تسرد مصادرها تحتها.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm leading-7">
        <p>
          زُرعت القهوة أول مرة في إثيوبيا ووصلت اليمن بحلول القرن الخامس عشر.
          <Citation
            label="1"
            sources={[
              {
                url: "https://coffee-history.example.com/origins",
                title: "أصول القهوة",
                description: "انتشرت القهوة من مرتفعات إثيوبيا إلى اليمن حيث شُربت مشروبًا أول مرة.",
              },
            ]}
          />
        </p>
      </CardContent>
    </Card>
  );
}

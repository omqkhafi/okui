"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Suggestion, Suggestions } from "@/components/okui/suggestions";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `children` هي التسمية؛ و`suggestion` ما يستلمه `onSelect`.
export default function SuggestionsLabelsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>تسمية أقصر</CardTitle>
        <CardDescription>
          يستطيع الزر أن يقول أقل من الرسالة التي يرسلها. والموجّه كله عنوانه.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Suggestions
          onSelect={outcome} // @outcome
        >
          <Suggestion suggestion="اكتب ملاحظات الإصدار للتغييرات منذ آخر وسم، مجمّعة حسب المجال.">
            ملاحظات الإصدار
          </Suggestion>
          <Suggestion suggestion="اقرأ الفروق واذكر أي أخطاء تجدها مع السطر الذي هي فيه.">
            ابحث عن أخطاء
          </Suggestion>
          <Suggestion suggestion="اشرح هذه الشيفرة كأنني لم أر المشروع من قبل.">اشرح</Suggestion>
        </Suggestions>
      </CardContent>
    </Card>
  );
}

"use client";

import { useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Suggestion, Suggestions } from "@/components/okui/suggestions";

// `children` هي التسمية؛ و`suggestion` ما يستلمه `onSelect`.
export default function SuggestionsLabelsExample() {
  const [sent, setSent] = useState("اضغط اقتراحًا");
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>تسمية أقصر</CardTitle>
        <CardDescription>
          يستطيع الزر أن يقول أقل من الرسالة التي يرسلها. والموجّه كله عنوانه.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Suggestions onSelect={setSent}>
          <Suggestion suggestion="اكتب ملاحظات الإصدار للتغييرات منذ آخر وسم، مجمّعة حسب المجال.">
            ملاحظات الإصدار
          </Suggestion>
          <Suggestion suggestion="اقرأ الفروق واذكر أي أخطاء تجدها مع السطر الذي هي فيه.">
            ابحث عن أخطاء
          </Suggestion>
          <Suggestion suggestion="اشرح هذه الشيفرة كأنني لم أر المشروع من قبل.">اشرح</Suggestion>
        </Suggestions>
      </CardContent>
      <CardFooter>
        <p className="text-sm text-muted-foreground" dir="auto" aria-live="polite">
          {sent}
        </p>
      </CardFooter>
    </Card>
  );
}

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Voice } from "@/components/okui/voice";

// `emotion` و`direction` منك. ويغذيهما نموذج يقرأ مزاج الكلمات، أو ميكروفونان يسمعان الجهة.
export default function VoiceMoodExample() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>المزاج والميل</CardTitle>
        <CardDescription>
          يصبغ المزاج الألوان: أخضر إن كان إيجابيًا وأحمر إن كان سلبيًا. ويحرّك الميل الحلقة نحو من
          يتحدث.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-4 py-4 text-center text-sm text-muted-foreground">
        <div className="flex flex-col items-center gap-3">
          <Voice type="ring" activity={0.5} emotion="positive" />
          <span>إيجابي</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <Voice type="ring" activity={0.5} emotion="negative" />
          <span>سلبي</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <Voice type="ring" activity={0.5} direction={1} />
          <span>يمين</span>
        </div>
      </CardContent>
    </Card>
  );
}

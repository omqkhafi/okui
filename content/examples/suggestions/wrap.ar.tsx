import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Suggestion, Suggestions } from "@/components/okui/suggestions";

const PROMPTS = [
  "لخّص هذا الملف",
  "جد الخطأ في آخر إيداع لي",
  "اشرح كيف تعمل الذاكرة المؤقتة",
  "اكتب اختبارات للمحلّل",
  "اقترح اسمًا أفضل لهذه الدالة",
  "راجع طلب الدمج",
];

// الصف يناسب المساحة فوق صندوق الكتابة؛ والالتفاف يناسب شاشة فيها متسع.
export default function SuggestionsWrapExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>محادثة فارغة</CardTitle>
        <CardDescription>
          يكسر `layout="wrap"` الصف على أسطر حيث يتسع المكان، مثل الشاشة قبل أول رسالة.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 py-4">
        <p className="text-lg font-medium">بمَ أستطيع مساعدتك؟</p>
        <Suggestions layout="wrap" className="justify-center">
          {PROMPTS.map((prompt) => (
            <Suggestion key={prompt} suggestion={prompt} />
          ))}
        </Suggestions>
      </CardContent>
    </Card>
  );
}

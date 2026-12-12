import { Avatar, AvatarBadge } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Separator } from "@/components/okui/separator";

const comments = [
  {
    name: "نورة العتيبي",
    time: "قبل ساعتين",
    text: "تبدو الحالة الفارغة الجديدة أوضح بكثير. هل يمكن أن نعيد استخدامها في صفحة التقارير؟",
    author: true,
    online: true,
  },
  {
    name: "خالد الشمري",
    time: "قبل ساعة",
    text: "نعم. سأنقلها إلى المكوّنات المشتركة بعد الظهر.",
    author: false,
    online: true,
  },
  {
    name: "سارة القحطاني",
    time: "قبل 20 دقيقة",
    text: "تبدو جيدة بالنسبة إليّ. سأوافق عليها بعد نجاح الاختبارات.",
    author: false,
    online: false,
  },
] as const;

// The avatar names the person and its badge says if they are online. Both are text, not color.
export default function AvatarContextCommentsExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle as="h3">النقاش</CardTitle>
        <CardDescription>ثلاثة تعليقات على هذا التغيير.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {comments.map((comment, index) => (
          <div key={comment.name} className="flex flex-col gap-4">
            {index > 0 ? <Separator /> : null}
            <div className="flex gap-3">
              <Avatar name={comment.name}>
                {comment.online ? (
                  <AvatarBadge label="متصل" />
                ) : (
                  <AvatarBadge label="غير متصل" className="bg-muted-foreground" />
                )}
              </Avatar>
              <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{comment.name}</span>
                  {comment.author ? <Badge variant="secondary">كاتب التغيير</Badge> : null}
                  <span className="text-muted-foreground">{comment.time}</span>
                </div>
                <p>{comment.text}</p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

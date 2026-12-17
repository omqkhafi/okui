import { Markdown } from "@/components/okui/markdown";
import { Message, MessageAvatar, MessageContent, MessageHeader } from "@/components/okui/message";

// دور الشخص خلفية في نهاية السطر، وردّ النموذج مسطّح بكامل العرض. وكلٌّ منهما يأخذ اتجاه نصه.
export default function MessageOverviewExample() {
  return (
    <div className="flex flex-col gap-4 w-full max-w-lg">
      <p className="text-sm text-muted-foreground">دوران، لكل منهما اسم يسمعه قارئ الشاشة.</p>
      <div className="flex flex-col gap-6">
        <Message from="user">
          <MessageContent>لماذا يفشل البناء عند المجموع؟</MessageContent>
        </Message>
        <Message from="assistant">
          <MessageHeader>
            <MessageAvatar name="المساعد" />
            <span>المساعد</span>
          </MessageHeader>
          <MessageContent>
            <Markdown size="sm">
              {
                "المجموع **نص** و`items.length` رقم. حوّله مرة واحدة حيث تُقرأ القيمة:\n\n```ts\nconst total = Number(form.total);\n```"
              }
            </Markdown>
          </MessageContent>
        </Message>
      </div>
    </div>
  );
}

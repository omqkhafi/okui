import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Message, MessageContent, MessageNotice, MessagePending } from "@/components/okui/message";

// تقول `status` أين وصل الدور. و`pending` و`streaming` يجعلانه مشغولًا لقارئ الشاشة؛ و`MessageNotice` يرسم الفشل تنبيهًا والإيقاف حالةً، ولا يرسم شيئًا فيما عدا ذلك.
export default function MessageStatesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>الحالات</CardTitle>
        <CardDescription>منتظر، وفاشل، وموقوف.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <Message from="assistant" status="pending">
          <MessagePending />
        </Message>
        <Message from="assistant" status="error">
          <MessageContent>حوّل المجموع مرة واحدة حيث</MessageContent>
          <MessageNotice />
        </Message>
        <Message from="assistant" status="stopped">
          <MessageContent>حوّل المجموع مرة واحدة حيث</MessageContent>
          <MessageNotice />
        </Message>
      </CardContent>
    </Card>
  );
}

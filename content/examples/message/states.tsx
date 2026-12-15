import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Message, MessageContent, MessageNotice, MessagePending } from "@/components/okui/message";

// `status` says where a turn stands. `pending` and `streaming` mark it busy for a screen reader;
// `MessageNotice` draws a failure as an alert and a stop as a status, and nothing otherwise.
export default function MessageStatesExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>States</CardTitle>
        <CardDescription>Pending, failed and stopped.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <Message from="assistant" status="pending">
          <MessagePending />
        </Message>
        <Message from="assistant" status="error">
          <MessageContent>Convert the total once, where</MessageContent>
          <MessageNotice />
        </Message>
        <Message from="assistant" status="stopped">
          <MessageContent>Convert the total once, where</MessageContent>
          <MessageNotice />
        </Message>
      </CardContent>
    </Card>
  );
}

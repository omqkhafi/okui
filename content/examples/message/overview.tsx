import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Markdown } from "@/components/okui/markdown";
import { Message, MessageAvatar, MessageContent, MessageHeader } from "@/components/okui/message";

// A person's turn is a fill at the end of the line, and the reply of a model is flat and takes the
// whole width. Each takes the direction of its own text.
export default function MessageOverviewExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>A conversation</CardTitle>
        <CardDescription>Two turns, each named for a screen reader.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <Message from="user">
          <MessageContent>Why does my build fail on the total?</MessageContent>
        </Message>
        <Message from="assistant">
          <MessageHeader>
            <MessageAvatar name="Assistant" />
            <span>Assistant</span>
          </MessageHeader>
          <MessageContent>
            <Markdown size="sm">
              {
                "The total is a **string** and `items.length` is a number. Convert it once, where the value is read:\n\n```ts\nconst total = Number(form.total);\n```"
              }
            </Markdown>
          </MessageContent>
        </Message>
      </CardContent>
    </Card>
  );
}

"use client";

import { useEffect } from "react"; // @outcome
import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageCopy,
  MessageFeedback,
  type MessageFeedbackValue,
} from "@/components/okui/message";
import { RefreshIcon } from "@/lib/okui/icons/refresh";
import { useOutcome } from "@/docs/outcome"; // @outcome

const REPLY = "حوّل المجموع مرة واحدة حيث تُقرأ القيمة، وعرّف الحقل رقمًا.";

// تظهر الإجراءات ما دام المؤشر فوق الدور أو التركيز فيه، وتظهر دائمًا على شاشة اللمس. وكل أيقونة اسمها تلميح. مرّر `reveal="always"` لإبقائها ظاهرة.
export default function MessageActionsExample() {
  const outcome = useOutcome(); // @outcome
  const [feedback, setFeedback] = useState<MessageFeedbackValue>(null);
  const [tries, setTries] = useState(1);
  useEffect(() => outcome({ feedback, tries }), [outcome, feedback, tries]); // @outcome
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>الإجراءات</CardTitle>
        <CardDescription>مرّر المؤشر فوق الردّ، أو تنقّل إليه بـ Tab.</CardDescription>
      </CardHeader>
      <CardContent>
        <Message from="assistant">
          <MessageContent>{REPLY}</MessageContent>
          <MessageActions>
            <MessageCopy text={REPLY} />
            <MessageFeedback value={feedback} onValueChange={setFeedback} />
            <MessageAction label="حاول مجددًا" onClick={() => setTries((value) => value + 1)}>
              <Icon icon={RefreshIcon} />
            </MessageAction>
          </MessageActions>
        </Message>
      </CardContent>
    </Card>
  );
}

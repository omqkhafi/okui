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

const REPLY = "Convert the total once, where the value is read, and type the field as a number.";

// The actions show while the pointer is over the turn or focus is in it, and always on a touch
// screen. Each icon is named by a tooltip. Pass `reveal="always"` to keep them in view.
export default function MessageActionsExample() {
  const outcome = useOutcome(); // @outcome
  const [feedback, setFeedback] = useState<MessageFeedbackValue>(null);
  const [tries, setTries] = useState(1);
  useEffect(() => outcome({ feedback, tries }), [outcome, feedback, tries]); // @outcome
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Actions</CardTitle>
        <CardDescription>Hover the reply, or tab into it.</CardDescription>
      </CardHeader>
      <CardContent>
        <Message from="assistant">
          <MessageContent>{REPLY}</MessageContent>
          <MessageActions>
            <MessageCopy text={REPLY} />
            <MessageFeedback value={feedback} onValueChange={setFeedback} />
            <MessageAction label="Try again" onClick={() => setTries((value) => value + 1)}>
              <Icon icon={RefreshIcon} />
            </MessageAction>
          </MessageActions>
        </Message>
      </CardContent>
    </Card>
  );
}

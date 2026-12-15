"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Marker } from "@/components/okui/marker";
import { Message, MessageContent } from "@/components/okui/message";
import { AlertCircleIcon } from "@/lib/okui/icons/alert-circle";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";

// `live` announces the marker when it is added, so a screen reader hears it without the page moving.
export default function MarkerConversationExample() {
  // 0: nothing added yet, 1: the connection was lost, 2: it came back.
  const [step, setStep] = useState(0);
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>In a conversation</CardTitle>
        <CardDescription>
          Markers sit between the messages. One added while people read is a live status.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Marker variant="separator">Today</Marker>
        <Message from="user">
          <MessageContent>Can you check the build?</MessageContent>
        </Message>
        <Marker variant="soft">You switched to Atlas Large</Marker>
        <Message from="assistant">
          <MessageContent>The build passes on the main branch.</MessageContent>
        </Message>
        {step >= 1 ? (
          <Marker live icon={AlertCircleIcon} tone="destructive">
            Connection lost
          </Marker>
        ) : null}
        {step >= 2 ? (
          <Marker live icon={CheckCircleIcon} tone="success">
            Reconnected
          </Marker>
        ) : null}
      </CardContent>
      <CardFooter>
        <Button
          variant="secondary"
          size="sm"
          disabled={step >= 2}
          onClick={() => setStep((value) => value + 1)}
        >
          Add a marker
        </Button>
      </CardFooter>
    </Card>
  );
}

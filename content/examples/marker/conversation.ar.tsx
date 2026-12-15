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

// يعلن `live` العلامة حين تُضاف، فيسمعها قارئ الشاشة دون أن تتحرك الصفحة.
export default function MarkerConversationExample() {
  // 0: nothing added yet, 1: the connection was lost, 2: it came back.
  const [step, setStep] = useState(0);
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>في محادثة</CardTitle>
        <CardDescription>
          تقع العلامات بين الرسائل. والتي تُضاف والناس يقرؤون حالة حيّة.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Marker variant="separator">اليوم</Marker>
        <Message from="user">
          <MessageContent>هل يمكنك أن تتحقق من البناء؟</MessageContent>
        </Message>
        <Marker variant="soft">انتقلت إلى أطلس الكبير</Marker>
        <Message from="assistant">
          <MessageContent>ينجح البناء على الفرع الرئيسي.</MessageContent>
        </Message>
        {step >= 1 ? (
          <Marker live icon={AlertCircleIcon} tone="destructive">
            انقطع الاتصال
          </Marker>
        ) : null}
        {step >= 2 ? (
          <Marker live icon={CheckCircleIcon} tone="success">
            عاد الاتصال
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
          أضف علامة
        </Button>
      </CardFooter>
    </Card>
  );
}

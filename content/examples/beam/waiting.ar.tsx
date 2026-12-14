"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

// It breathes while it needs a person, and the answer washes across it in its own color.
export default function BeamWaitingArExample() {
  const [answer, setAnswer] = useState<"yes" | "no">();

  return (
    <Card className="w-full max-w-sm">
      <Beam
        motion="pulse"
        finish="wave"
        active={!answer}
        tone={answer === "yes" ? "success" : answer === "no" ? "destructive" : "warning"}
      />
      <CardHeader>
        <CardTitle>ننشر 2.4 على الإنتاج؟</CardTitle>
        <CardDescription>اجتاز البناء 212 فحصًا.</CardDescription>
      </CardHeader>
      <CardContent>
        <p role="status" className="text-sm text-muted-foreground">
          {answer === "yes" ? "تمت الموافقة. جارٍ النشر." : answer === "no" ? "رُفض." : "بانتظارك."}
        </p>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        {answer ? (
          <Button variant="ghost" onClick={() => setAnswer(undefined)}>
            اسأل من جديد
          </Button>
        ) : (
          <>
            <Button variant="ghost" onClick={() => setAnswer("no")}>
              ارفض
            </Button>
            <Button onClick={() => setAnswer("yes")}>وافق</Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
}

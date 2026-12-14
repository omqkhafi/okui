"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { RevealButton } from "@/components/okui/reveal-button";

// Held, a key is on screen only while the finger is down. Toggled, it stays to be copied by hand.
export default function RevealButtonOverviewArExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>مفاتيح API</CardTitle>
        <CardDescription>اضغط العين الأولى مطوّلًا، وانقر الثانية.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <RevealButton label="المفتاح الحي" secret="sk_live_8fQ2xZ9a" masked="sk_live_••••••••" />
        <RevealButton
          mode="toggle"
          label="مفتاح الاختبار"
          secret="sk_test_3kP7mN1c"
          masked="sk_test_••••••••"
        />
      </CardContent>
    </Card>
  );
}

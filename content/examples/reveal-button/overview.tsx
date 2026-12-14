"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { RevealButton } from "@/components/okui/reveal-button";

// Held, a key is on screen only while the finger is down. Toggled, it stays to be copied by hand.
export default function RevealButtonOverviewExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>API keys</CardTitle>
        <CardDescription>Hold the first eye; press the second.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <RevealButton label="Live key" secret="sk_live_8fQ2xZ9a" masked="sk_live_••••••••" />
        <RevealButton
          mode="toggle"
          label="Test key"
          secret="sk_test_3kP7mN1c"
          masked="sk_test_••••••••"
        />
      </CardContent>
    </Card>
  );
}

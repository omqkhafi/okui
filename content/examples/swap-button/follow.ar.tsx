"use client";

import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { SwapButton } from "@/components/okui/swap-button";
import { UserAddIcon } from "@/lib/okui/icons/user-add";

export default function SwapButtonFollowExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>سارة حداد</CardTitle>
        <CardDescription>مصممة منتجات في الرياض.</CardDescription>
        <CardAction>
          <SwapButton
            size="sm"
            states={[
              { value: "follow", label: "متابعة", icon: UserAddIcon },
              { value: "following", label: "تتابعه", variant: "secondary", tone: "success" },
            ]}
          />
        </CardAction>
      </CardHeader>
    </Card>
  );
}

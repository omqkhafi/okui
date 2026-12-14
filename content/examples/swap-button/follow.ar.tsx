"use client";

import { useState } from "react";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { SwapButton } from "@/components/okui/swap-button";
import { UserAddIcon } from "@/lib/okui/icons/user-add";

export default function SwapButtonFollowExample() {
  const [following, setFollowing] = useState(false);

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
              { value: "following", label: "تتابعها", variant: "secondary", tone: "success" },
            ]}
            onValueChange={(value) => setFollowing(value === "following")}
          />
        </CardAction>
      </CardHeader>
      <CardContent>
        <p role="status" className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground tabular-nums">
            {128 + Number(following)}
          </span>{" "}
          متابعًا
        </p>
      </CardContent>
    </Card>
  );
}

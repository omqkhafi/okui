"use client";

import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { SwapButton } from "@/components/okui/swap-button";
import { UserAddIcon } from "@/lib/okui/icons/user-add";

export default function SwapButtonFollowExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Sara Haddad</CardTitle>
        <CardDescription>Product designer in Riyadh.</CardDescription>
        <CardAction>
          <SwapButton
            size="sm"
            states={[
              { value: "follow", label: "Follow", icon: UserAddIcon },
              { value: "following", label: "Following", variant: "secondary", tone: "success" },
            ]}
          />
        </CardAction>
      </CardHeader>
    </Card>
  );
}

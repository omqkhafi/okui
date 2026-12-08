"use client";

import { useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/okui/avatar";

// A picture that fails keeps the fallback. `onLoadingStatusChange` tells the page about it.
export default function AvatarStateErrorExample() {
  const [status, setStatus] = useState("idle");
  return (
    <div className="flex items-center gap-4">
      <Avatar size="lg" name="نورة العتيبي" onLoadingStatusChange={(next) => setStatus(next)}>
        <AvatarImage src="/avatars/missing.png" />
        <AvatarFallback />
      </Avatar>
      <span className="text-sm text-muted-foreground">
        الحالة: <bdi dir="ltr">{status}</bdi>
      </span>
    </div>
  );
}

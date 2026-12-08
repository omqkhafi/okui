"use client";

import { useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/okui/avatar";

const photo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Crect width='96' height='96' fill='%233b6fd8'/%3E%3Ccircle cx='48' cy='38' r='16' fill='%23fff' opacity='.85'/%3E%3Cpath d='M16 96a32 32 0 0 1 64 0z' fill='%23fff' opacity='.85'/%3E%3C/svg%3E";

// `render` makes the root a button. It is named by `name` from the start, while the image loads.
export default function AvatarInteractiveExample() {
  const [opened, setOpened] = useState(0);
  return (
    <div className="flex items-center gap-4">
      <Avatar
        size="lg"
        name="نورة العتيبي"
        render={<button type="button" />}
        onClick={() => setOpened((n) => n + 1)}
      >
        <AvatarImage src={photo} />
        <AvatarFallback delay={600} />
      </Avatar>
      <span className="text-sm text-muted-foreground">
        عدد مرات الفتح: <bdi dir="ltr">{opened}</bdi>
      </span>
    </div>
  );
}

"use client";

import { useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { HeartIcon } from "@/lib/okui/icons/heart";

// `pressed` and `onPressedChange` own the state, here to draw the count. The name stays the same in
// both states, and the count is for the eye.
export default function ToggleContextLikeExample() {
  const [liked, setLiked] = useState(false);
  const count = 41 + (liked ? 1 : 0);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Sara Haddad</CardTitle>
        <CardDescription>2 hours ago</CardDescription>
      </CardHeader>
      <CardContent>
        <p>The new tokens are out. Tell me what reads badly.</p>
      </CardContent>
      <CardFooter>
        <Toggle
          pressed={liked}
          onPressedChange={setLiked}
          className="data-pressed:bg-rose-500/12 data-pressed:text-rose-600 data-pressed:[&_svg]:fill-current dark:data-pressed:text-rose-400"
        >
          <Icon icon={HeartIcon} />
          <span className="sr-only">Like</span>
          <span aria-hidden="true">{count}</span>
        </Toggle>
      </CardFooter>
    </Card>
  );
}

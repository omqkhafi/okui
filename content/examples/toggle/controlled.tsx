"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { BellIcon } from "@/lib/okui/icons/bell";

// You own the state with pressed and onPressedChange. A press and your own code change the same value.
export default function ToggleControlledExample() {
  const [on, setOn] = useState(true);

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Toggle variant="outline" pressed={on} onPressedChange={setOn}>
          <Icon icon={BellIcon} />
          Notifications
        </Toggle>
        <Button variant="ghost" onClick={() => setOn(false)}>
          Turn off
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        {on ? "Notifications are on." : "Notifications are off."}
      </p>
    </div>
  );
}

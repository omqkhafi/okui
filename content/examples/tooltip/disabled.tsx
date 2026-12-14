"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// `disabled` turns the tooltip off and leaves its trigger working.
export default function TooltipDisabledExample() {
  const [hints, setHints] = React.useState(true);
  return (
    <div className="flex items-center gap-3">
      <Tooltip disabled={!hints}>
        <TooltipTrigger render={<Button variant="secondary" />}>Share</TooltipTrigger>
        <TooltipContent>Anyone with the link can view</TooltipContent>
      </Tooltip>
      <Button variant="ghost" onClick={() => setHints((on) => !on)}>
        {hints ? "Turn hints off" : "Turn hints on"}
      </Button>
    </div>
  );
}

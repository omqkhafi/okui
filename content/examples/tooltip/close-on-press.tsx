"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";

// A press closes the tooltip by default, so it does not cover what the press changed. With
// `closeOnPress={false}` it stays, for a button whose tooltip is worth reading after each press.
export default function TooltipClosePressExample() {
  const [count, setCount] = React.useState(0);
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 py-10">
      <Tooltip>
        <TooltipTrigger
          render={<Button variant="secondary" onClick={() => setCount((n) => n + 1)} />}
        >
          Closes on press
        </TooltipTrigger>
        <TooltipContent side="bottom">Pressed {count} times</TooltipContent>
      </Tooltip>
      <Tooltip closeOnPress={false}>
        <TooltipTrigger
          render={<Button variant="secondary" onClick={() => setCount((n) => n + 1)} />}
        >
          Stays on press
        </TooltipTrigger>
        <TooltipContent side="bottom">Pressed {count} times</TooltipContent>
      </Tooltip>
    </div>
  );
}

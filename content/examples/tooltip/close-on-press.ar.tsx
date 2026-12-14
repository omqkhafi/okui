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
          يُغلق عند الضغط
        </TooltipTrigger>
        <TooltipContent side="bottom">عدد الضغطات: {count}</TooltipContent>
      </Tooltip>
      <Tooltip closeOnPress={false}>
        <TooltipTrigger
          render={<Button variant="secondary" onClick={() => setCount((n) => n + 1)} />}
        >
          يبقى عند الضغط
        </TooltipTrigger>
        <TooltipContent side="bottom">عدد الضغطات: {count}</TooltipContent>
      </Tooltip>
    </div>
  );
}

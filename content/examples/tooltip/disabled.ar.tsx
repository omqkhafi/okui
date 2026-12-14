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
        <TooltipTrigger render={<Button variant="secondary" />}>مشاركة</TooltipTrigger>
        <TooltipContent>يمكن لأي شخص لديه الرابط أن يطّلع عليه</TooltipContent>
      </Tooltip>
      <Button variant="ghost" onClick={() => setHints((on) => !on)}>
        {hints ? "أوقف التلميحات" : "شغّل التلميحات"}
      </Button>
    </div>
  );
}

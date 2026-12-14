"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `open` with `onOpenChange` controls the menu. Every change says why in `details.reason`, and
// `details.cancel()` refuses it. `defaultOpen` starts it open without controlling it.
export default function MenuControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Menu
        open={open}
        onOpenChange={(next, details) => {
          setOpen(next);
          outcome({ open: next, reason: details.reason }); // @outcome
        }}
      >
        <MenuTrigger render={<Button variant="secondary" />}>الخيارات</MenuTrigger>
        <MenuContent>
          <MenuItem value="one">الأول</MenuItem>
          <MenuItem value="two">الثاني</MenuItem>
        </MenuContent>
      </Menu>
      <Button variant="ghost" onClick={() => setOpen((value) => !value)}>
        {open ? "أغلقها من الخارج" : "افتحها من الخارج"}
      </Button>
    </div>
  );
}

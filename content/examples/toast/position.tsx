"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster, type ToastPosition } from "@/components/okui/toast";

const positions: { value: ToastPosition; label: string }[] = [
  { value: "top-start", label: "Top start" },
  { value: "top-center", label: "Top center" },
  { value: "top-end", label: "Top end" },
  { value: "bottom-start", label: "Bottom start" },
  { value: "bottom-center", label: "Bottom center" },
  { value: "bottom-end", label: "Bottom end" },
];

// Six positions: top or bottom, then start, center or end. Start and end follow the writing
// direction, so the same value is the left in English and the right in Arabic.
export default function ToastPositionExample() {
  const toast = useToaster();
  const [position, setPosition] = React.useState<ToastPosition>("bottom-end");

  return (
    <>
      <div className="grid max-w-md grid-cols-3 gap-2">
        {positions.map((item) => (
          <Button
            key={item.value}
            variant={position === item.value ? "default" : "secondary"}
            aria-pressed={position === item.value}
            onClick={() => {
              setPosition(item.value);
              toast("Event created", { description: item.label });
            }}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <Toaster toaster={toast} position={position} />
    </>
  );
}

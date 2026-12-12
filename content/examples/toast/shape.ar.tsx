"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Toaster, useToaster } from "@/components/okui/toast";

const shapes = ["sharp", "rounded", "pill"] as const;

// A toast takes its radius from `--ok-radius-surface`, so `data-ok-shape` on a container changes
// it with the cards. The region renders in place, so the container reaches it.
export default function ToastShapeExample() {
  const toast = useToaster();
  const [shape, setShape] = React.useState<(typeof shapes)[number]>("rounded");

  return (
    <div data-ok-shape={shape} className="flex flex-wrap gap-2">
      {shapes.map((item) => (
        <Button
          key={item}
          variant={shape === item ? "default" : "outline"}
          aria-pressed={shape === item}
          onClick={() => {
            setShape(item);
            toast.success("حُفظت التغييرات", { description: item });
          }}
        >
          {item}
        </Button>
      ))}
      <Toaster toaster={toast} />
    </div>
  );
}

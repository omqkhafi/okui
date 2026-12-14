"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";

const PLANS = [
  { id: "team", name: "الفريق", price: "90 ريالًا شهريًا" },
  { id: "studio", name: "الاستوديو", price: "240 ريالًا شهريًا" },
];

// The halo sets the chosen one apart. And aria-pressed says it in words.
export default function BeamPickedArExample() {
  const [plan, setPlan] = useState("studio");

  return (
    <div role="group" aria-label="الخطة" className="flex w-full max-w-sm gap-4">
      {PLANS.map(({ id, name, price }) => (
        <Button
          key={id}
          variant="secondary"
          aria-pressed={plan === id}
          className="h-auto flex-1 justify-start p-4"
          onClick={() => setPlan(id)}
        >
          {plan === id ? <Beam shape="outer" /> : null}
          <span className="flex flex-col items-start gap-1">
            <span className="font-semibold">{name}</span>
            <span className="text-muted-foreground">{price}</span>
          </span>
        </Button>
      ))}
    </div>
  );
}

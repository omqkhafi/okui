"use client";

import { useState } from "react";

import { SwapButton } from "@/components/okui/swap-button";
import { AddIcon } from "@/lib/okui/icons/add";

const PRODUCTS = ["Linen notebook", "Brass pen", "Desk lamp"];

// One button, two meanings: each row steps between Add and Added, and the bag keeps count.
export default function SwapButtonOverviewExample() {
  const [bag, setBag] = useState<string[]>([]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
      <p role="status" className="text-sm font-medium tabular-nums">
        In your bag: {bag.length}
      </p>
      <ul className="flex flex-col gap-2 text-sm">
        {PRODUCTS.map((name) => (
          <li
            key={name}
            className={`flex items-center justify-between gap-3 rounded-(--ok-radius-control) py-2 ps-3 pe-2 transition-colors duration-700 motion-reduce:transition-none ${bag.includes(name) ? "bg-success/15" : "bg-muted/50"}`}
          >
            {name}
            <SwapButton
              size="sm"
              states={[
                { value: "add", label: "Add", icon: AddIcon },
                { value: "added", label: "Added", variant: "secondary", tone: "success" },
              ]}
              onValueChange={(value) =>
                setBag((all) =>
                  value === "added" ? [...all, name] : all.filter((item) => item !== name),
                )
              }
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

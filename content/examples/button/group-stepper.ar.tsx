"use client";

import { useState } from "react";

import { Button, ButtonGroup, ButtonGroupText } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";
import { MinusIcon } from "@/lib/okui/icons/minus";

export default function ButtonGroupStepperExample() {
  const [quantity, setQuantity] = useState(1);

  return (
    <ButtonGroup aria-label="الكمية">
      <Button
        variant="outline"
        size="icon"
        aria-label="إنقاص"
        disabled={quantity <= 1}
        onClick={() => setQuantity((n) => n - 1)}
      >
        <Icon icon={MinusIcon} />
      </Button>
      <ButtonGroupText aria-live="polite" className="min-w-12 justify-center tabular-nums">
        {quantity}
      </ButtonGroupText>
      <Button
        variant="outline"
        size="icon"
        aria-label="زيادة"
        disabled={quantity >= 9}
        onClick={() => setQuantity((n) => n + 1)}
      >
        <Icon icon={AddIcon} />
      </Button>
    </ButtonGroup>
  );
}

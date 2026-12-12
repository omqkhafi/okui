"use client";

import { Add01Icon, MinusSignIcon } from "@hugeicons/core-free-icons";
import { useState } from "react";

import { Button, ButtonGroup, ButtonGroupText } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonGroupStepperExample() {
  const [quantity, setQuantity] = useState(1);

  return (
    <ButtonGroup aria-label="Quantity">
      <Button
        variant="outline"
        size="icon"
        aria-label="Decrease"
        disabled={quantity <= 1}
        onClick={() => setQuantity((n) => n - 1)}
      >
        <Icon icon={MinusSignIcon} />
      </Button>
      <ButtonGroupText aria-live="polite" className="min-w-12 justify-center tabular-nums">
        {quantity}
      </ButtonGroupText>
      <Button
        variant="outline"
        size="icon"
        aria-label="Increase"
        disabled={quantity >= 9}
        onClick={() => setQuantity((n) => n + 1)}
      >
        <Icon icon={Add01Icon} />
      </Button>
    </ButtonGroup>
  );
}

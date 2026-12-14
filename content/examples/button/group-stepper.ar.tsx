"use client";

import { useState } from "react";

import { Button, ButtonGroup, ButtonGroupText } from "@/components/okui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";
import { MinusIcon } from "@/lib/okui/icons/minus";

export default function ButtonGroupStepperExample() {
  const [quantity, setQuantity] = useState(1);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>دفتر كتّان</CardTitle>
        <CardDescription>مقاس A5، ‏120 صفحة منقّطة.</CardDescription>
      </CardHeader>
      <CardFooter className="justify-between gap-2">
        <ButtonGroup aria-label="الكمية">
          <Button
            variant="secondary"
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
            variant="secondary"
            size="icon"
            aria-label="زيادة"
            disabled={quantity >= 9}
            onClick={() => setQuantity((n) => n + 1)}
          >
            <Icon icon={AddIcon} />
          </Button>
        </ButtonGroup>
        <Button>أضف إلى السلة</Button>
      </CardFooter>
    </Card>
  );
}

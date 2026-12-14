"use client";

import { useEffect, useRef, useState } from "react";

import { Button, ButtonGroup, ButtonGroupText } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";
import { MinusIcon } from "@/lib/okui/icons/minus";

// In a card footer a secondary fill is lost on the band, so the stepper takes the page's fill.
export default function ButtonGroupStepperExample() {
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState(0);
  const [change, setChange] = useState<"added" | "edited">();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const add = () => {
    setChange(cart === 0 ? "added" : "edited");
    setCart((n) => n + quantity);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setChange(undefined), 2000);
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>دفتر كتان</CardTitle>
        <CardDescription>مقاس A5، 120 صفحة منقّطة.</CardDescription>
      </CardHeader>
      <CardContent>
        <div
          role="status"
          className={`flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none ${change === "added" ? "bg-success/15" : change === "edited" ? "bg-warning/15" : "bg-muted/50"}`}
        >
          {cart === 0 ? (
            <span className="text-muted-foreground">سلتك فارغة.</span>
          ) : (
            <span className="tabular-nums">في سلتك: {cart}</span>
          )}
          {change ? (
            <span className={`font-medium ${change === "added" ? "text-success" : "text-warning"}`}>
              {change === "added" ? "أضيف" : "تحدّث"}
            </span>
          ) : null}
        </div>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <ButtonGroup aria-label="الكمية" className="rounded-(--ok-radius-control) bg-background">
          <Button
            variant="ghost"
            size="icon"
            aria-label="إنقاص"
            disabled={quantity <= 1}
            focusableWhenDisabled
            onClick={() => setQuantity((n) => n - 1)}
          >
            <Icon icon={MinusIcon} />
          </Button>
          <ButtonGroupText
            aria-live="polite"
            className="min-w-12 justify-center bg-transparent tabular-nums"
          >
            {quantity}
          </ButtonGroupText>
          <Button
            variant="ghost"
            size="icon"
            aria-label="زيادة"
            disabled={quantity >= 9}
            focusableWhenDisabled
            onClick={() => setQuantity((n) => n + 1)}
          >
            <Icon icon={AddIcon} />
          </Button>
        </ButtonGroup>
        <Button onClick={add}>أضف إلى السلة</Button>
      </CardFooter>
    </Card>
  );
}

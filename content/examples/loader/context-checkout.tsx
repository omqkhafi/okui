"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Input } from "@/components/okui/input";
import { Loader } from "@/components/okui/loader";
import { Separator } from "@/components/okui/separator";
import { useOutcome } from "@/docs/outcome"; // @outcome

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A checkout summary with two kinds of waiting. Applying a code recalculates one row, so the Loader
// sits in that row and takes `delay`: a fast answer never flashes it. Placing the order is the
// Button's own pending state, so there is no second Loader for it.
export default function LoaderContextCheckoutExample() {
  const outcome = useOutcome(); // @outcome
  const [applying, setApplying] = React.useState(false);
  const [applied, setApplied] = React.useState(false);

  async function apply() {
    setApplying(true);
    await wait(1200);
    setApplied(true);
    setApplying(false);
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Order summary</CardTitle>
        <CardDescription>2 items, delivered by Thursday.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Input
            onValueChange={outcome} // @outcome
            fullWidth
            aria-label="Promo code"
            placeholder="Promo code"
            defaultValue="SPRING10"
          />
          <Button variant="secondary" disabled={applying || applied} onClick={apply}>
            Apply
          </Button>
        </div>
        <div className="flex flex-col gap-2 text-sm" aria-busy={applying}>
          <dl className="flex flex-col gap-2">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular-nums">SAR 284.00</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd className="tabular-nums">SAR 15.00</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Discount</dt>
              <dd className="flex items-center gap-2 tabular-nums">
                {applying ? <Loader size="sm" delay={200} label="Applying the code" /> : null}
                {applied ? "-SAR 28.40" : "None"}
              </dd>
            </div>
          </dl>
          <Separator />
          <dl>
            <div className="flex justify-between font-medium">
              <dt>Total</dt>
              <dd className="tabular-nums">{applied ? "SAR 270.60" : "SAR 299.00"}</dd>
            </div>
          </dl>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          fullWidth
          loadingText="Placing order"
          successText="Order placed"
          onClick={() => wait(1800)}
        >
          Place order
        </Button>
      </CardFooter>
    </Card>
  );
}

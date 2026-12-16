"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Checkbox } from "@/components/okui/checkbox";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A delivery address. Each text control has a label of its own, linked by id. The checkbox is
// wrapped by its label, so the whole line is the target.
export default function LabelContextCheckoutExample() {
  const outcome = useOutcome(); // @outcome
  const [saved, setSaved] = useState<string>();

  return (
    <Card className="w-full max-w-md">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(String(new FormData(event.currentTarget).get("name")));
        }}
        onChange={() => setSaved(undefined)}
      >
        <CardHeader>
          <CardTitle as="h3">Delivery address</CardTitle>
          <CardDescription>Where should we send your order?</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 py-(--ok-card-spacing)">
          <div className="flex flex-col gap-2">
            <Label htmlFor="label-checkout-name" required>
              Full name
            </Label>
            <Input
              onValueChange={(value) => outcome(value, "name")} // @outcome
              fullWidth
              id="label-checkout-name"
              name="name"
              required
              autoComplete="name"
              defaultValue="Sara Johnson"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="label-checkout-street" required>
              Street address
            </Label>
            <Input
              onValueChange={(value) => outcome(value, "street")} // @outcome
              fullWidth
              id="label-checkout-street"
              name="street"
              required
              autoComplete="street-address"
              defaultValue="14 Cedar Lane"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="label-checkout-city" required>
                City
              </Label>
              <Input
                onValueChange={(value) => outcome(value, "city")} // @outcome
                fullWidth
                id="label-checkout-city"
                name="city"
                required
                autoComplete="address-level2"
                defaultValue="Riverton"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="label-checkout-postcode" required>
                Postcode
              </Label>
              <Input
                onValueChange={(value) => outcome(value, "postcode")} // @outcome
                fullWidth
                id="label-checkout-postcode"
                name="postcode"
                required
                autoComplete="postal-code"
                defaultValue="40212"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="label-checkout-notes">Delivery notes</Label>
            <Textarea
              onValueChange={(value) => outcome(value, "notes")} // @outcome
              fullWidth
              id="label-checkout-notes"
              name="notes"
              placeholder="Gate code, a safe place, the best time"
            />
          </div>
          <Label>
            <Checkbox
              onCheckedChange={(value) => outcome(value, "remember")} // @outcome
              name="remember"
              defaultChecked
            />
            Save this address for next time
          </Label>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">Save address</Button>
          {saved ? (
            <p className="text-sm text-muted-foreground">
              Saved for <bdi>{saved}</bdi>
            </p>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  );
}

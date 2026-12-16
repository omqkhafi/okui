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
          <CardTitle as="h3">عنوان التوصيل</CardTitle>
          <CardDescription>إلى أين نرسل طلبك؟</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 py-(--ok-card-spacing)">
          <div className="flex flex-col gap-2">
            <Label htmlFor="label-checkout-name" required>
              الاسم الكامل
            </Label>
            <Input
              onValueChange={(value) => outcome(value, "name")} // @outcome
              fullWidth
              id="label-checkout-name"
              name="name"
              required
              autoComplete="name"
              defaultValue="سارة العلي"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="label-checkout-street" required>
              عنوان الشارع
            </Label>
            <Input
              onValueChange={(value) => outcome(value, "street")} // @outcome
              fullWidth
              id="label-checkout-street"
              name="street"
              required
              autoComplete="street-address"
              defaultValue="14 شارع الأرز"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="label-checkout-city" required>
                المدينة
              </Label>
              <Input
                onValueChange={(value) => outcome(value, "city")} // @outcome
                fullWidth
                id="label-checkout-city"
                name="city"
                required
                autoComplete="address-level2"
                defaultValue="الرياض"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="label-checkout-postcode" required>
                الرمز البريدي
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
            <Label htmlFor="label-checkout-notes">ملاحظات التوصيل</Label>
            <Textarea
              onValueChange={(value) => outcome(value, "notes")} // @outcome
              fullWidth
              id="label-checkout-notes"
              name="notes"
              placeholder="رمز البوابة، مكان آمن، أفضل وقت"
            />
          </div>
          <Label>
            <Checkbox
              onCheckedChange={(value) => outcome(value, "remember")} // @outcome
              name="remember"
              defaultChecked
            />
            احفظ هذا العنوان للمرة القادمة
          </Label>
        </CardContent>
        <CardFooter className="gap-3">
          <Button type="submit">حفظ العنوان</Button>
          {saved ? (
            <p className="text-sm text-muted-foreground">
              تم الحفظ باسم <bdi>{saved}</bdi>
            </p>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  );
}

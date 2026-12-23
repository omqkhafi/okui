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
        <CardTitle>ملخص الطلب</CardTitle>
        <CardDescription>منتجان، يصلان بحلول الخميس.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Input
            onValueChange={outcome} // @outcome
            fullWidth
            aria-label="رمز الخصم"
            placeholder="رمز الخصم"
            defaultValue="SPRING10"
          />
          <Button variant="secondary" disabled={applying || applied} onClick={apply}>
            تطبيق
          </Button>
        </div>
        <div className="flex flex-col gap-2 text-sm" aria-busy={applying}>
          <dl className="flex flex-col gap-2">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">المجموع الفرعي</dt>
              <dd className="tabular-nums">284.00 ر.س</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">الشحن</dt>
              <dd className="tabular-nums">15.00 ر.س</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">الخصم</dt>
              <dd className="flex items-center gap-2 tabular-nums">
                {applying ? <Loader size="sm" delay={200} label="جارٍ تطبيق الرمز" /> : null}
                {applied ? "-28.40 ر.س" : "لا يوجد"}
              </dd>
            </div>
          </dl>
          <Separator />
          <dl>
            <div className="flex justify-between font-medium">
              <dt>الإجمالي</dt>
              <dd className="tabular-nums">{applied ? "270.60 ر.س" : "299.00 ر.س"}</dd>
            </div>
          </dl>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          fullWidth
          loadingText="جارٍ تأكيد الطلب"
          successText="تم تأكيد الطلب"
          onClick={() => wait(1800)}
        >
          تأكيد الطلب
        </Button>
      </CardFooter>
    </Card>
  );
}

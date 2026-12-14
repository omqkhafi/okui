"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Wave } from "@/components/okui/wave";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";

// Both screens share one layout, so the badge becomes a check as the front passes over it.
export default function WaveOverviewArExample() {
  const [paid, setPaid] = useState(false);
  const rows = [
    ["من", "التشغيل ·· 4821"],
    ["الفاتورة", "INV-1042"],
    ["الوصول", paid ? "12:47" : "خلال ثوانٍ"],
  ];

  return (
    <Card className="w-full max-w-sm py-0">
      <Wave screen={paid ? "paid" : "review"}>
        <div className="flex flex-col items-center gap-4 p-6 text-center">
          {paid ? (
            <span className="grid size-12 place-items-center rounded-full bg-success/15 text-success">
              <Icon icon={CheckCircleIcon} className="size-7" />
            </span>
          ) : (
            <span className="grid size-12 place-items-center rounded-full bg-muted font-semibold">
              دن
            </span>
          )}
          <div>
            <p role="status" className="text-muted-foreground">
              {paid ? "دُفع إلى" : "تدفع إلى"}{" "}
              <span className="font-medium text-foreground">استوديو دار النور</span>
            </p>
            <p className="text-3xl font-semibold tabular-nums">2,400.00 ر.س</p>
          </div>
          <dl className="flex w-full flex-col gap-3 rounded-(--ok-radius-surface) bg-muted/50 p-4 text-sm">
            {rows.map(([name, value]) => (
              <div key={name} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="font-medium tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <Button size="lg" fullWidth onClick={() => setPaid(!paid)}>
            {paid ? "تم" : "أكّد"}
          </Button>
        </div>
      </Wave>
    </Card>
  );
}

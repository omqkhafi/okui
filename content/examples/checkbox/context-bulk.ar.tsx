"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent } from "@/components/okui/card";
import { Checkbox, CheckboxGroup } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";
import { Separator } from "@/components/okui/separator";
import { useOutcome } from "@/docs/outcome"; // @outcome

const messages = [
  { id: "m1", from: "ليلى حسن", subject: "ملاحظات مراجعة التصميم", time: "09:12" },
  { id: "m2", from: "عمر فاروق", subject: "الفاتورة 2041 جاهزة", time: "08:47" },
  { id: "m3", from: "الفوترة", subject: "تُجدَّد خطتك يوم الجمعة", time: "أمس" },
  { id: "m4", from: "نورة صالح", subject: "غداء يوم الخميس؟", time: "أمس" },
];

// The parent box selects every message. The actions stay off until something is selected.
export default function CheckboxContextBulkExample() {
  const outcome = useOutcome(); // @outcome
  const [selected, setSelected] = useState<string[]>(["m2"]);
  const [archived, setArchived] = useState<string[]>([]);
  const rows = messages.filter((message) => !archived.includes(message.id));
  const chosen = selected.filter((id) => rows.some((row) => row.id === id));

  return (
    <Card className="w-full max-w-lg">
      <CardContent>
        <CheckboxGroup
          aria-label="البريد الوارد"
          value={chosen}
          onValueChange={setSelected}
          allValues={rows.map((row) => row.id)}
        >
          <div className="flex items-center gap-3 pb-1">
            <Label>
              <Checkbox
                onCheckedChange={outcome} // @outcome
                parent
              />
              تحديد الكل
            </Label>
            {chosen.length > 0 ? <Badge variant="secondary">{chosen.length} محدَّد</Badge> : null}
            <Button
              variant="secondary"
              size="sm"
              className="ms-auto"
              disabled={chosen.length === 0}
              onClick={() => setArchived((before) => [...before, ...chosen])}
            >
              أرشفة
            </Button>
          </div>
          <Separator />
          <div className="flex flex-col gap-3 pt-2">
            {rows.map((row) => (
              <Label key={row.id} className="w-full items-start">
                <Checkbox value={row.id} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-medium">{row.from}</span>
                  <span className="truncate text-sm text-muted-foreground">{row.subject}</span>
                </span>
                <span className="text-xs text-muted-foreground">{row.time}</span>
              </Label>
            ))}
            {rows.length === 0 ? (
              <p className="text-sm text-muted-foreground">بريدك الوارد فارغ.</p>
            ) : null}
          </div>
        </CheckboxGroup>
      </CardContent>
    </Card>
  );
}

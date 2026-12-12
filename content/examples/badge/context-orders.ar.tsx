import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Undo02Icon,
} from "@hugeicons/core-free-icons";

import { Badge } from "@/components/okui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";

const STATUS = {
  paid: { variant: "success", label: "مدفوع", icon: CheckmarkCircle02Icon },
  pending: { variant: "warning", label: "قيد الانتظار", icon: Clock01Icon },
  refunded: { variant: "info", label: "مستردّ", icon: Undo02Icon },
  failed: { variant: "destructive", label: "فشل", icon: Alert02Icon },
} as const;

const orders = [
  { id: "#10482", customer: "نورة العتيبي", total: "128.00 ر.س", status: "paid" },
  { id: "#10481", customer: "خالد الشمري", total: "64.50 ر.س", status: "pending" },
  { id: "#10480", customer: "سارة القحطاني", total: "212.00 ر.س", status: "refunded" },
  { id: "#10479", customer: "فهد الدوسري", total: "39.90 ر.س", status: "failed" },
] as const;

// Every status has text and an icon, so the color is never the whole message. The order number and
// the amount are text that always runs the same way, so they read the same in either direction.
export default function BadgeContextOrdersExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle as="h3">أحدث الطلبات</CardTitle>
        <CardDescription>آخر أربعة طلبات من متجرك.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-border">
          {orders.map((order) => {
            const status = STATUS[order.status];
            return (
              <li key={order.id} className="flex items-center gap-3 py-3 text-sm">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{order.customer}</span>
                  <bdi dir="ltr" className="text-muted-foreground">
                    {order.id}
                  </bdi>
                </div>
                <bdi className="tabular-nums">{order.total}</bdi>
                <Badge variant={status.variant}>
                  <Icon icon={status.icon} data-icon="inline-start" />
                  {status.label}
                </Badge>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

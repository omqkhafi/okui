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
  paid: { variant: "success", label: "Paid", icon: CheckmarkCircle02Icon },
  pending: { variant: "warning", label: "Pending", icon: Clock01Icon },
  refunded: { variant: "info", label: "Refunded", icon: Undo02Icon },
  failed: { variant: "destructive", label: "Failed", icon: Alert02Icon },
} as const;

const orders = [
  { id: "#10482", customer: "Ada Lovelace", total: "$128.00", status: "paid" },
  { id: "#10481", customer: "Grace Hopper", total: "$64.50", status: "pending" },
  { id: "#10480", customer: "Linus Torvalds", total: "$212.00", status: "refunded" },
  { id: "#10479", customer: "Margaret Hamilton", total: "$39.90", status: "failed" },
] as const;

// Every status has text and an icon, so the color is never the whole message. The order number and
// the amount are text that always runs the same way, so they read the same in either direction.
export default function BadgeContextOrdersExample() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle as="h3">Recent orders</CardTitle>
        <CardDescription>The last four orders from your store.</CardDescription>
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
                <bdi dir="ltr" className="tabular-nums">
                  {order.total}
                </bdi>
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

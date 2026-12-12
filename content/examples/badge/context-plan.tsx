import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";

const features = ["Unlimited projects", "10 team members", "Priority support"];

// A badge as a label on a plan: it names the plan in a word, and another badge carries the saving.
export default function BadgeContextPlanExample() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <CardTitle as="h3">Team</CardTitle>
        <CardDescription>For a group that ships together.</CardDescription>
        <CardAction>
          <Badge size="lg">Most popular</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="flex items-baseline gap-2">
          <bdi dir="ltr" className="text-3xl font-semibold tabular-nums">
            $24
          </bdi>
          <span className="text-sm text-muted-foreground">per month</span>
          <Badge variant="info">Save 20%</Badge>
        </p>
        <ul className="flex flex-col gap-2 text-sm">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-2">
              <Icon icon={CheckmarkCircle02Icon} className="size-4 text-success" />
              {feature}
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button fullWidth>Start free trial</Button>
      </CardFooter>
    </Card>
  );
}

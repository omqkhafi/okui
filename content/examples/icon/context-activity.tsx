import { Badge } from "@/components/okui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";

const events = [
  {
    icon: CheckCircleIcon,
    status: "Succeeded",
    tone: "text-primary",
    title: "Deploy to production",
    detail: "Build 482 finished in 2 minutes.",
    time: "10:42",
  },
  {
    icon: AlertIcon,
    status: "Failed",
    tone: "text-destructive",
    title: "Nightly backup",
    detail: "The storage bucket was not reachable.",
    time: "03:00",
  },
  {
    icon: InfoCircleIcon,
    status: "Scheduled",
    tone: "text-muted-foreground",
    title: "Database upgrade",
    detail: "Planned for Sunday, 01:00.",
    time: "Sun",
  },
];

// An activity feed. The status is only the icon here, so each icon has an `aria-label` that says it,
// the same word a sighted person gets from its shape and color. The color is `currentColor`, set by
// a text class, so it is never the only sign.
export default function IconContextActivityExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Activity</CardTitle>
        <CardDescription>What happened in this project today.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-border">
          {events.map((event) => (
            <li key={event.title} className="flex items-start gap-3 py-3">
              <Icon icon={event.icon} className={event.tone} aria-label={event.status} />
              <div className="flex flex-1 flex-col">
                <span className="text-sm font-medium">{event.title}</span>
                <span className="text-sm text-muted-foreground">{event.detail}</span>
              </div>
              <Badge variant="secondary">{event.time}</Badge>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

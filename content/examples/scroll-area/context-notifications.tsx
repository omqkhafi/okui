import { Badge } from "@/components/okui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { ScrollArea } from "@/components/okui/scroll-area";

const items = [
  { title: "Build passed", detail: "main · 2 minutes ago", tag: "CI" },
  {
    title: "New comment on your pull request",
    detail: "Kofi Mensah · 14 minutes ago",
    tag: "Review",
  },
  { title: "Deploy to staging finished", detail: "v1.12.0 · 1 hour ago", tag: "Deploy" },
  { title: "Invoice for October is ready", detail: "Billing · 3 hours ago", tag: "Billing" },
  { title: "Wren Takahashi mentioned you", detail: "Q4 roadmap · yesterday", tag: "Mention" },
  { title: "Database migration scheduled", detail: "Friday, 02:00 · yesterday", tag: "Ops" },
  { title: "Two new members joined the team", detail: "Design · 2 days ago", tag: "Team" },
  { title: "Security digest for the week", detail: "Security · 3 days ago", tag: "Security" },
];

// A card whose list scrolls while its header stays: the card has a height, the list takes the rest,
// and a fade marks that there is more below.
export default function ScrollAreaContextNotificationsExample() {
  return (
    <Card className="h-96 w-96 max-w-full">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
      </CardHeader>
      <CardContent className="min-h-0 flex-1">
        <ScrollArea edges="fade" label="Notifications" className="h-full">
          <ul className="flex flex-col divide-y divide-border">
            {items.map((item) => (
              <li key={item.title} className="flex items-start justify-between gap-3 py-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{item.title}</span>
                  <span className="text-sm text-muted-foreground">{item.detail}</span>
                </div>
                <Badge variant="secondary">{item.tag}</Badge>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

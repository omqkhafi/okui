import { AnnouncementBar } from "@/components/okui/announcement-bar";

// `inset` makes the bar a card with margins and the radius of surfaces, for a page whose top is not
// edge to edge.
export default function AnnouncementBarInsetExample() {
  return (
    <div className="w-full rounded-(--ok-radius-surface) border border-border bg-muted/40 py-1">
      <AnnouncementBar
        inset
        tone="success"
        variant="outline"
        messages={[
          {
            id: "inset",
            message: "Your payment went through.",
            action: { label: "View the receipt", href: "#receipt" },
          },
        ]}
      />
    </div>
  );
}

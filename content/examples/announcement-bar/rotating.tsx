import { AnnouncementBar } from "@/components/okui/announcement-bar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Several announcements rotate every four seconds. The pointer over the bar or focus inside stops it,
// and `controls` adds Previous, Next, a pause toggle and a line that shows the time left.
export default function AnnouncementBarRotatingExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <AnnouncementBar
        onIndexChange={(index) => outcome("index", index)} // @outcome
        controls
        interval={4000}
        messages={[
          {
            id: "sale",
            message: "Fall sale: 30% off annual plans.",
            action: { label: "See plans", href: "#plans" },
          },
          {
            id: "beta",
            badge: "Beta",
            message: "Workflows are now open.",
            action: { label: "Try it", href: "#beta" },
          },
          { id: "maintenance", message: "Maintenance on Friday, 02:00 to 03:00 UTC." },
        ]}
      />
    </div>
  );
}

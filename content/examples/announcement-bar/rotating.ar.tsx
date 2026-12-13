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
            message: "تخفيضات الخريف: خصم 30% على الخطط السنوية.",
            action: { label: "شاهد الخطط", href: "#plans" },
          },
          {
            id: "beta",
            badge: "تجريبي",
            message: "سير العمل مفتوحة الآن.",
            action: { label: "جرّبها", href: "#beta" },
          },
          { id: "maintenance", message: "صيانة يوم الجمعة من 02:00 إلى 03:00 بتوقيت غرينتش." },
        ]}
      />
    </div>
  );
}

import { AnnouncementBar } from "@/components/okui/announcement-bar";

// `edge="bottom"` puts the bar on the bottom edge, with its line on the side that faces the page. A
// fixed one leaves its space at the end of the page, so the last lines are never hidden under it.
export default function AnnouncementBarBottomExample() {
  return (
    <div className="relative h-56 w-full transform-gpu overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="h-full overflow-y-auto">
        <div className="space-y-3 p-4 text-sm text-muted-foreground">
          {Array.from({ length: 8 }, (_, index) => (
            <p key={index}>سطر من الصفحة، فوق شريط مثبّت في الأسفل.</p>
          ))}
        </div>
        <AnnouncementBar
          edge="bottom"
          position="fixed"
          messages={[
            {
              id: "cookies",
              message: "نستخدم ملفات تعريف الارتباط لإبقائك مسجّلًا.",
              action: { label: "اقرأ المزيد", href: "#privacy" },
            },
          ]}
        />
      </div>
    </div>
  );
}

import { AnnouncementBar, AnnouncementBarMessage } from "@/components/okui/announcement-bar";
import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";

// `AnnouncementBarMessage` is one announcement, and the children of the bar are as many as you
// like. Put what you want inside: a Button of any look, a link in the text, your own badge.
export default function AnnouncementBarComposeExample() {
  return (
    <div className="w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <AnnouncementBar tone="info" variant="outline" label="فعالية">
        <AnnouncementBarMessage
          badge={<Badge variant="outline">مباشر</Badge>}
          countdown={{ to: "2030-01-01T00:00:00Z", label: "تبدأ بعد" }}
        >
          انضم إلى فعالية الإطلاق.{" "}
          <a href="#terms" className="underline underline-offset-4">
            الشروط
          </a>
        </AnnouncementBarMessage>
      </AnnouncementBar>
      <div className="border-t border-border p-3">
        <Button size="sm" render={<a href="#join" />}>
          انضم الآن
        </Button>
      </div>
    </div>
  );
}

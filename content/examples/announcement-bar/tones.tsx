import { AnnouncementBar, type AnnouncementTone } from "@/components/okui/announcement-bar";

const tones: { tone: AnnouncementTone; message: string }[] = [
  { tone: "neutral", message: "Docs now live at docs.example.com." },
  { tone: "info", message: "Version 2.4 adds dark mode to every page." },
  { tone: "success", message: "Your migration finished with no errors." },
  { tone: "warning", message: "Scheduled maintenance on Friday from 02:00 to 03:00 UTC." },
  { tone: "destructive", message: "Payments are down. We are working on it." },
];

// The tone is the meaning. It sets the color and the icon, and says its name to a screen reader first.
export default function AnnouncementBarTonesExample() {
  return (
    <div className="flex w-full flex-col gap-3">
      {tones.map(({ tone, message }) => (
        <div
          key={tone}
          className="overflow-hidden rounded-(--ok-radius-surface) border border-border"
        >
          <AnnouncementBar tone={tone} dismissible={false} messages={[{ id: tone, message }]} />
        </div>
      ))}
    </div>
  );
}

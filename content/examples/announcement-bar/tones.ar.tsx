import { AnnouncementBar, type AnnouncementTone } from "@/components/okui/announcement-bar";

const tones: { tone: AnnouncementTone; message: string }[] = [
  { tone: "neutral", message: "انتقلت الوثائق إلى docs.example.com." },
  { tone: "info", message: "الإصدار 2.4 يضيف الوضع الداكن إلى كل الصفحات." },
  { tone: "success", message: "انتهى نقل بياناتك دون أخطاء." },
  { tone: "warning", message: "صيانة مجدولة يوم الجمعة من 02:00 إلى 03:00 بتوقيت غرينتش." },
  { tone: "destructive", message: "خدمة الدفع متوقفة. نعمل على إصلاحها." },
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

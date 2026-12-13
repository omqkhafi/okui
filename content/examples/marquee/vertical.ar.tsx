import { Marquee } from "@/components/okui/marquee";

const events = [
  ["اكتمل النشر", "منذ دقيقتين"],
  ["تعليق جديد على الخارطة", "منذ 9 دقائق"],
  ["دُفعت الفاتورة", "منذ 21 دقيقة"],
  ["انضمّت لينا إلى الفريق", "منذ ساعة"],
  ["اكتمل النسخ الاحتياطي", "منذ 3 ساعات"],
  ["تمت ترقية الخطة", "منذ 5 ساعات"],
];

// `orientation="vertical"` runs down the column. The row needs a height, from a class.
export default function MarqueeVerticalExample() {
  return (
    <Marquee
      orientation="vertical"
      label="آخر النشاطات"
      gap="0.5rem"
      className="h-64 w-full max-w-sm"
    >
      {events.map(([text, when]) => (
        <div
          key={text}
          className="flex items-center justify-between gap-4 rounded-(--ok-radius-control) border border-border bg-card px-4 py-3 text-sm text-card-foreground"
        >
          <span>{text}</span>
          <span className="text-muted-foreground">{when}</span>
        </div>
      ))}
    </Marquee>
  );
}

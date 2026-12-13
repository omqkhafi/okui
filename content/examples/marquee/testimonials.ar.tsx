import { Marquee } from "@/components/okui/marquee";

const quotes = [
  { name: "لينا الحارثي", role: "قائدة التصميم", text: "أطلقنا التصميم الجديد في نصف الوقت." },
  { name: "عمر الريّس", role: "مهندس", text: "الوثائق تجيب عن السؤال قبل أن أسأله." },
  { name: "ميي تاناكا", role: "مؤسسة", text: "انتقل فريقنا كله في عصر يوم واحد." },
  { name: "سارة الدهّان", role: "مديرة منتج", text: "ردّ الدعم أسرع من تحميل الصفحة." },
  { name: "إدريس القاسم", role: "المدير التقني", text: "الأداة الوحيدة التي لا يطلب أحد استبدالها." },
];

// Cards are content too: any node can be an item, and it keeps its own focus and clicks.
export default function MarqueeTestimonialsExample() {
  return (
    <Marquee label="آراء العملاء" gap="1.5rem" speed={40}>
      {quotes.map((quote) => (
        <figure
          key={quote.name}
          className="flex w-72 flex-col gap-3 rounded-(--ok-radius-surface) border border-border bg-card p-4 text-card-foreground"
        >
          <blockquote className="text-sm text-pretty">{quote.text}</blockquote>
          <figcaption className="text-sm">
            <span className="font-medium">{quote.name}</span>
            <span className="text-muted-foreground"> · {quote.role}</span>
          </figcaption>
        </figure>
      ))}
    </Marquee>
  );
}

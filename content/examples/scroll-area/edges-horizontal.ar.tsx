import { ScrollArea } from "@/components/okui/scroll-area";

const topics = [
  "الكل",
  "التصميم",
  "إمكانية الوصول",
  "الحركة",
  "الخطوط",
  "الألوان",
  "النماذج",
  "التنقل",
  "البيانات",
  "الكتابة",
];

// Edges work on the inline axis too, and follow the direction of the page: the fade is at the
// right end first in English and at the left end first in Arabic.
export default function ScrollAreaEdgesHorizontalExample() {
  return (
    <ScrollArea
      orientation="horizontal"
      edges="fade"
      type="auto"
      label="المواضيع"
      className="w-80 max-w-full"
    >
      <ul className="flex w-max gap-2 p-3">
        {topics.map((topic) => (
          <li
            key={topic}
            className="rounded-(--ok-radius-badge) border border-border px-3 py-1 text-sm whitespace-nowrap"
          >
            {topic}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}

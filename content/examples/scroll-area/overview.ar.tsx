import { ScrollArea } from "@/components/okui/scroll-area";

const tags = Array.from({ length: 50 }, (_, index) => `الإصدار ${50 - index}`);

// `label` names the viewport and makes it a landmark. The area needs a size: the viewport fills it.
// No scrollbar is drawn, and an edge fades while the list continues past it.
export default function ScrollAreaOverviewExample() {
  return (
    <ScrollArea label="الوسوم" surface className="h-72 w-56 max-w-full">
      <div className="p-4">
        <h4 className="mb-3 text-sm font-medium">الوسوم</h4>
        {tags.map((tag) => (
          <div key={tag} className="py-2 text-sm">
            {tag}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}

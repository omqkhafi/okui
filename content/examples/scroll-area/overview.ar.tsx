import { ScrollArea } from "@/components/okui/scroll-area";

const tags = Array.from({ length: 50 }, (_, index) => `الإصدار ${50 - index}`);

// `label` names the viewport and makes it a landmark. The area needs a size: the viewport fills it
// and the scrollbar sits over its edge. It shows while the pointer is over the list or it scrolls.
export default function ScrollAreaOverviewExample() {
  return (
    <ScrollArea label="الوسوم" bordered className="h-72 w-56 max-w-full">
      <div className="p-4">
        <h4 className="mb-3 text-sm font-medium">الوسوم</h4>
        {tags.map((tag) => (
          <div key={tag} className="border-b border-border py-2 text-sm last:border-b-0">
            {tag}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}

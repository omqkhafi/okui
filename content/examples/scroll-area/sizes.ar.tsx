import { ScrollArea } from "@/components/okui/scroll-area";

const sizes = ["sm", "default", "lg"] as const;

const tags = Array.from({ length: 20 }, (_, index) => `الإصدار ${50 - index}`);

// `size` sets how thick the scrollbar is: 10, 12 or 16 px with its padding.
export default function ScrollAreaSizesExample() {
  return (
    <div className="grid w-full max-w-md grid-cols-3 gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex flex-col gap-2">
          <code className="text-xs text-muted-foreground" dir="ltr">
            {size}
          </code>
          <ScrollArea scrollbar size={size} type="always" label={size} surface className="h-40">
            <ul className="p-3">
              {tags.map((tag) => (
                <li key={tag} className="py-1 text-sm">
                  {tag}
                </li>
              ))}
            </ul>
          </ScrollArea>
        </div>
      ))}
    </div>
  );
}

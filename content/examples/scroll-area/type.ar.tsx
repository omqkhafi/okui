import { ScrollArea } from "@/components/okui/scroll-area";

const types = ["hover", "scroll", "auto", "always"] as const;

const tags = Array.from({ length: 20 }, (_, index) => `الإصدار ${50 - index}`);

// `type` decides when the scrollbar shows: while the pointer is over the area or it scrolls
// (`hover`, the default), only while it scrolls (`scroll`), whenever the content overflows
// (`auto`), or always, even when the content fits (`always`).
export default function ScrollAreaTypeExample() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
      {types.map((type) => (
        <div key={type} className="flex flex-col gap-2">
          <code className="text-xs text-muted-foreground" dir="ltr">
            type="{type}"
          </code>
          <ScrollArea scrollbar type={type} label={type} surface className="h-44">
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

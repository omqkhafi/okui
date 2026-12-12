import { Button } from "@/components/okui/button";
import { Card, CardHeader, CardTitle } from "@/components/okui/card";
import { FieldLookProvider } from "@/hooks/okui/use-field-look";

// The same card and buttons three times. Only `soft` has depth by itself; `depth` gives it to any
// look, here to `outline`. The rows name it, so the page's own choice does not change them.
const ROWS = [
  { title: "Soft", variant: "soft", depth: true },
  { title: "Outline", variant: "outline", depth: false },
  { title: "Outline with depth", variant: "outline", depth: true },
] as const;

export default function ShadowsDepthExample() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-3">
      {ROWS.map((row) => (
        <FieldLookProvider key={row.title} variant={row.variant} depth={row.depth}>
          <Card size="sm">
            <CardHeader>
              <CardTitle as="h3">{row.title}</CardTitle>
            </CardHeader>
            <div className="flex flex-wrap gap-2 px-(--card-spacing)">
              <Button>Save</Button>
              <Button variant="secondary">Preview</Button>
            </div>
          </Card>
        </FieldLookProvider>
      ))}
    </div>
  );
}

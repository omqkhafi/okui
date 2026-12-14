import { Card, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

// The three kinds of card. None has an edge: `soft` has a shadow (md) that stands in for it,
// `muted` is a quieter fill, and `bare` has neither.
const LOOKS = [
  { variant: "soft", title: "ناعمة", text: "تعبئة يبرزها ظل." },
  { variant: "muted", title: "هادئة", text: "تعبئة أخف بلا ظل." },
  { variant: "bare", title: "عارية", text: "المحتوى وحده." },
] as const;

export default function ShadowsLooksExample() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-3">
      {LOOKS.map((look) => (
        <Card key={look.variant} variant={look.variant} size="sm">
          <CardHeader>
            <CardTitle as="h3">{look.title}</CardTitle>
            <CardDescription>{look.text}</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}

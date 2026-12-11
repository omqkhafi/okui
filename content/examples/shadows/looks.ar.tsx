import { Card, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

// One card in each of the three looks. `default` is the edge with a light shadow (xs), `soft` has no
// edge and a deeper shadow (md) that stands in for it, and `bare` has neither fill, edge nor shadow.
const LOOKS = [
  { variant: "default", title: "محدَّد", text: "حافة وظل خفيف." },
  { variant: "soft", title: "ناعم", text: "بلا حافة: الظل هو الذي يرسم البطاقة." },
  { variant: "bare", title: "عارٍ", text: "المحتوى وحده." },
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

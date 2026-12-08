import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  cardTargetClass,
} from "@/components/okui/card";

// The whole card answers to the pointer, and the link inside is the one thing with focus. The link
// stretches over the card with `cardTargetClass`; the card itself is never a tab stop.
export default function CardInteractiveExample() {
  return (
    <Card interactive className="w-full max-w-sm">
      <CardHeader>
        <CardTitle as="h3">
          <a href="#project" className={cardTargetClass}>
            Project update
          </a>
        </CardTitle>
        <CardDescription>What changed this week.</CardDescription>
      </CardHeader>
    </Card>
  );
}

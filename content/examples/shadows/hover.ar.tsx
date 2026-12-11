import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  cardTargetClass,
} from "@/components/okui/card";

// A card that answers to the pointer rises one step: an outline card from xs to md, a soft one from
// md to lg. The shadow changes over --ok-dur-hover with --ok-ease-out, and not at all under reduced
// motion, so nothing here is written by hand.
export default function ShadowsHoverExample() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-2">
      <Card interactive size="sm">
        <CardHeader>
          <CardTitle as="h3">
            <a href="#outline" className={cardTargetClass}>
              بطاقة محدَّدة
            </a>
          </CardTitle>
          <CardDescription>تستقر عند xs وترتفع إلى md.</CardDescription>
        </CardHeader>
      </Card>
      <Card interactive variant="soft" size="sm">
        <CardHeader>
          <CardTitle as="h3">
            <a href="#soft" className={cardTargetClass}>
              بطاقة ناعمة
            </a>
          </CardTitle>
          <CardDescription>تستقر عند md وترتفع إلى lg.</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

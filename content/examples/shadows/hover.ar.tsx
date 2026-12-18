import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  cardTargetClass,
} from "@/components/okui/card";

// A card that answers to the pointer: a soft one washes under the pointer and stays at md, and a muted one, which has no
// shadow, deepens its fill. Both change over --ok-dur-hover, and at once under reduced motion.
export default function ShadowsHoverExample() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-2">
      <Card interactive variant="soft" size="sm">
        <CardHeader>
          <CardTitle as="h3">
            <a href="#soft" className={cardTargetClass}>
              بطاقة ناعمة
            </a>
          </CardTitle>
          <CardDescription>تستقر على md ويعلوها غسل عند التمرير.</CardDescription>
        </CardHeader>
      </Card>
      <Card interactive variant="muted" size="sm">
        <CardHeader>
          <CardTitle as="h3">
            <a href="#muted" className={cardTargetClass}>
              بطاقة هادئة
            </a>
          </CardTitle>
          <CardDescription>بلا ظل: تعمق تعبئتها.</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

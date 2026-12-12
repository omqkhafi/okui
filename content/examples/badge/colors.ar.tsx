import { Badge } from "@/components/okui/badge";

// A categorical color tells kinds apart, such as the method of a request. It is never a status:
// success and failure stay on the status variants.
export default function BadgeColorsExample() {
  return (
    <div className="flex flex-col gap-3">
      {(["soft", "solid", "outline"] as const).map((look) => (
        <div key={look} className="flex flex-wrap items-center gap-2">
          <Badge color="teal" look={look}>
            تصميم
          </Badge>
          <Badge color="sky" look={look}>
            تطوير
          </Badge>
          <Badge color="violet" look={look}>
            منتج
          </Badge>
          <Badge color="orchid" look={look}>
            تسويق
          </Badge>
          <Badge color="rose" look={look}>
            مبيعات
          </Badge>
          <Badge color="amber" look={look}>
            دعم
          </Badge>
        </div>
      ))}
    </div>
  );
}

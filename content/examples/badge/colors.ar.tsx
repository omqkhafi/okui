import { Badge } from "@/components/okui/badge";

// A categorical color tells kinds apart, such as the method of a request. It is never a status:
// success and failure stay on the status variants.
export default function BadgeColorsExample() {
  return (
    <div className="flex flex-col gap-3">
      {(["soft", "solid", "outline"] as const).map((appearance) => (
        <div key={appearance} className="flex flex-wrap items-center gap-2">
          <Badge color="teal" appearance={appearance}>
            تصميم
          </Badge>
          <Badge color="sky" appearance={appearance}>
            تطوير
          </Badge>
          <Badge color="violet" appearance={appearance}>
            منتج
          </Badge>
          <Badge color="orchid" appearance={appearance}>
            تسويق
          </Badge>
          <Badge color="rose" appearance={appearance}>
            مبيعات
          </Badge>
          <Badge color="amber" appearance={appearance}>
            دعم
          </Badge>
        </div>
      ))}
    </div>
  );
}

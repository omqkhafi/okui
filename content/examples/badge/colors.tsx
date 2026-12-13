import { Badge } from "@/components/okui/badge";

// A categorical color tells kinds apart, such as the method of a request. It is never a status:
// success and failure stay on the status variants.
export default function BadgeColorsExample() {
  return (
    <div className="flex flex-col gap-3">
      {(["soft", "solid", "outline"] as const).map((appearance) => (
        <div key={appearance} className="flex flex-wrap items-center gap-2">
          <Badge color="teal" appearance={appearance}>
            GET
          </Badge>
          <Badge color="sky" appearance={appearance}>
            POST
          </Badge>
          <Badge color="violet" appearance={appearance}>
            PUT
          </Badge>
          <Badge color="orchid" appearance={appearance}>
            PATCH
          </Badge>
          <Badge color="rose" appearance={appearance}>
            DELETE
          </Badge>
          <Badge color="amber" appearance={appearance}>
            HEAD
          </Badge>
        </div>
      ))}
    </div>
  );
}

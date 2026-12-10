import { Badge } from "@/components/okui/badge";

// A categorical color tells kinds apart, such as the method of a request. It is never a status:
// success and failure stay on the status variants.
export default function BadgeColorsExample() {
  return (
    <div className="flex flex-col gap-3">
      {(["soft", "solid", "outline"] as const).map((look) => (
        <div key={look} className="flex flex-wrap items-center gap-2">
          <Badge color="teal" look={look}>
            GET
          </Badge>
          <Badge color="sky" look={look}>
            POST
          </Badge>
          <Badge color="violet" look={look}>
            PUT
          </Badge>
          <Badge color="orchid" look={look}>
            PATCH
          </Badge>
          <Badge color="rose" look={look}>
            DELETE
          </Badge>
          <Badge color="amber" look={look}>
            HEAD
          </Badge>
        </div>
      ))}
    </div>
  );
}

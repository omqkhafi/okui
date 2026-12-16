import { Badge } from "@/components/okui/badge";

// `render` makes the badge another element and keeps its look. It answers the pointer and the
// keyboard only now that it is a link.
export default function BadgeLinkExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge render={<a href="#changelog" />}>ما الجديد</Badge>
      <Badge variant="secondary" render={<a href="#docs" />}>
        التوثيق
      </Badge>
      <Badge variant="link" render={<a href="#more" />}>
        اقرأ المزيد
      </Badge>
    </div>
  );
}

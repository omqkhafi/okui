import { Breadcrumb } from "@/components/okui/breadcrumb";
import { HomeIcon } from "@/lib/okui/icons/home";

// The path as data: the last item is the page you are on, so it is not a link and says `aria-current="page"`.
// The arrow between the steps turns by itself in a page that reads from the other side.
export default function BreadcrumbOverviewExample() {
  return (
    <Breadcrumb
      items={[
        { label: "الرئيسية", href: "#home", icon: HomeIcon },
        { label: "المكونات", href: "#components" },
        { label: "التنقل", href: "#navigation" },
        { label: "مسار التنقل" },
      ]}
    />
  );
}

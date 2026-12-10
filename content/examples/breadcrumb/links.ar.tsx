import { Breadcrumb } from "@/components/okui/breadcrumb";

// A step with an `href` is a link, and one with only `onClick` is a button. A link to another site, or one that opens
// a new tab, gets `rel="noopener noreferrer"`. `renderLink` draws every link with your router's, such as Next's `Link`.
export default function BreadcrumbLinksExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Breadcrumb
        aria-label="الروابط"
        items={[
          { label: "الرئيسية", href: "#home" },
          { label: "موقعنا", href: "https://ui.omqkhafi.dev", target: "_blank" },
          { label: "قسم" },
          { label: "هذه الصفحة" },
        ]}
      />
      <Breadcrumb
        aria-label="برابط الموجّه"
        renderLink={(item) => <a href={item.href} data-router="" />}
        items={[
          { label: "الرئيسية", href: "#home" },
          { label: "التوثيق", href: "#docs" },
          { label: "هذه الصفحة" },
        ]}
      />
    </div>
  );
}

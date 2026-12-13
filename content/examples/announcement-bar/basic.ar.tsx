import { AnnouncementBar } from "@/components/okui/announcement-bar";

// One short announcement with one action, above the header of the site.
export default function AnnouncementBarBasicExample() {
  return (
    <div className="w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <AnnouncementBar
        label="أخبار المنتج"
        messages={[
          {
            id: "release",
            message: "وصل «ركن 4.0»: الوثائق والخطط والدورات في مكان واحد.",
            action: { label: "اطّلع على الجديد", href: "#changelog" },
          },
        ]}
      />
    </div>
  );
}

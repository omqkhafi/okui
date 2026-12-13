import { AnnouncementBar } from "@/components/okui/announcement-bar";

// One short announcement with one action, above the header of the site.
export default function AnnouncementBarBasicExample() {
  return (
    <div className="w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <AnnouncementBar
        label="Product news"
        messages={[
          {
            id: "release",
            message: "Fieldwork 4.0 is here: docs, plans and cycles in one place.",
            action: { label: "See what’s new", href: "#changelog" },
          },
        ]}
      />
    </div>
  );
}

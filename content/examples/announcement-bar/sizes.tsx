import { AnnouncementBar, type AnnouncementSize } from "@/components/okui/announcement-bar";

const sizes: AnnouncementSize[] = ["sm", "default", "lg"];

// The size sets the text, the padding and the buttons. The bar is never shorter than its buttons.
export default function AnnouncementBarSizesExample() {
  return (
    <div className="flex w-full flex-col gap-3">
      {sizes.map((size) => (
        <div
          key={size}
          className="overflow-hidden rounded-(--ok-radius-surface) border border-border"
        >
          <AnnouncementBar
            size={size}
            tone="info"
            messages={[
              {
                id: size,
                message: "The new guide to migrating from v1 is ready.",
                action: { label: "Read the guide", href: "#guide" },
              },
            ]}
          />
        </div>
      ))}
    </div>
  );
}

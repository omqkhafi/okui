import { AnnouncementBar, type AnnouncementVariant } from "@/components/okui/announcement-bar";

const variants: AnnouncementVariant[] = ["soft", "solid"];

// `soft` is a wash of the text color with the tone on the icon, `solid` the tone as a fill. A neutral solid bar
// is the inverted one: the text color as the surface.
export default function AnnouncementBarVariantsExample() {
  return (
    <div className="flex w-full flex-col gap-3">
      {variants.map((variant) => (
        <div
          key={variant}
          className="overflow-hidden rounded-(--ok-radius-surface) border border-border"
        >
          <AnnouncementBar
            variant={variant}
            dismissible={false}
            messages={[
              {
                id: variant,
                message: "تخفيضات الخريف: خصم 30% على الخطط السنوية.",
                badge: "تخفيض",
                action: { label: "شاهد الخطط", href: "#plans" },
              },
            ]}
          />
        </div>
      ))}
      <div className="overflow-hidden rounded-(--ok-radius-surface) border border-border">
        <AnnouncementBar
          tone="success"
          variant="solid"
          dismissible={false}
          messages={[
            {
              id: "solid-success",
              message: "تخفيضات الخريف: خصم 30% على الخطط السنوية.",
              badge: "تخفيض",
              action: { label: "شاهد الخطط", href: "#plans" },
            },
          ]}
        />
      </div>
    </div>
  );
}

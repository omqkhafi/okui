import {
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/okui/scroll-area";

const sections = ["Overview", "Install", "Usage", "Styling", "Accessibility", "Right to left"];

// The parts, put together by hand: a reading bar along the top that scales with
// `--scroll-area-progress-y`, which the root holds, and a thicker scrollbar through `--ok-scrollbar`.
export default function ScrollAreaComposeExample() {
  return (
    <ScrollAreaRoot
      type="auto"
      className="h-72 w-96 max-w-full rounded-(--ok-radius-surface) border border-border [--ok-scrollbar:1rem]"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left bg-primary [--scroll-area-progress-y:inherit] [transform:scaleX(var(--scroll-area-progress-y,0))] rtl:origin-right"
      />
      <ScrollAreaViewport role="region" aria-label="Guide">
        <ScrollAreaContent className="flex flex-col gap-6 p-5">
          {sections.map((section) => (
            <section key={section}>
              <h4 className="mb-1 text-sm font-medium">{section}</h4>
              <p className="text-sm text-muted-foreground">
                A scroll area keeps native scrolling and draws scrollbars that follow the theme. The
                wheel, touch, the keyboard and find in page all work as they do in the browser.
              </p>
            </section>
          ))}
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar>
        <ScrollAreaThumb className="bg-primary/60" />
      </ScrollAreaScrollbar>
      <ScrollAreaCorner />
    </ScrollAreaRoot>
  );
}

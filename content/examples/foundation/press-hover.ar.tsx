// ok-press scales a control while it is pressed. ok-hover adds a faint overlay on hover, and only on
// a device that can hover, so a touch screen never keeps a hover state.
export default function FoundationPressHoverExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <button
        type="button"
        className="ok-focus-ring ok-press rounded-(--ok-radius-control) border border-border-strong px-4 py-2 text-sm"
      >
        ok-press
      </button>
      <button
        type="button"
        className="ok-focus-ring ok-hover rounded-(--ok-radius-control) border border-border-strong px-4 py-2 text-sm"
      >
        ok-hover
      </button>
      <button
        type="button"
        className="ok-focus-ring ok-press ok-hover rounded-(--ok-radius-control) bg-primary px-4 py-2 text-sm text-primary-foreground"
      >
        كلاهما
      </button>
    </div>
  );
}

// ok-press scales a control while it is pressed. ok-hover adds a faint overlay on hover, and only
// on a device that can hover, so a touch screen never keeps a sticky hover state.
export default function FoundationPressHoverExample() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-(--ok-radius-surface-lg) bg-card p-5 shadow-md">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="ok-focus-ring ok-press rounded-(--ok-radius-control) bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground"
        >
          ok-press
        </button>
        <button
          type="button"
          className="ok-focus-ring ok-hover rounded-(--ok-radius-control) bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground"
        >
          ok-hover
        </button>
        <button
          type="button"
          className="ok-focus-ring ok-press ok-hover rounded-(--ok-radius-control) bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Both
        </button>
      </div>
      <p className="text-xs text-muted-foreground">
        Hover to see the surface wash; press and hold to feel the 0.97 scale settle.
      </p>
    </div>
  );
}

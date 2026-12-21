// ok-focus-ring draws the ring on :focus-visible only, so a mouse click leaves nothing behind.
// Controls sit on flat fills with no borders. Press Tab to move through them.
export default function FoundationFocusRingExample() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-(--ok-radius-surface-lg) bg-card p-5 shadow-md">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="ok-focus-ring ok-press ok-hover rounded-(--ok-radius-control) bg-secondary px-3.5 py-2 text-sm font-medium text-secondary-foreground"
        >
          Action
        </button>
        <a
          href="#focus"
          className="ok-focus-ring rounded-(--ok-radius-control) px-2 py-1 text-sm font-medium underline underline-offset-4"
        >
          Inline link
        </a>
        <input
          aria-label="Filter items"
          placeholder="Filter items"
          className="ok-focus-ring min-w-36 flex-1 rounded-(--ok-radius-control) bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground"
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Click any control and no ring appears. Press Tab to see the keyboard mark.
      </p>
    </div>
  );
}

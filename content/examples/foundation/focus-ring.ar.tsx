// ok-focus-ring draws the ring on :focus-visible only, so a mouse click leaves nothing behind. Press
// Tab to move through these.
export default function FoundationFocusRingExample() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          className="ok-focus-ring rounded-(--ok-radius-control) border border-border-strong px-3 py-2 text-sm"
        >
          الأول
        </button>
        <a
          href="#focus-ring"
          className="ok-focus-ring rounded-(--ok-radius-control) px-1 text-sm underline underline-offset-4"
        >
          رابط
        </a>
        <input
          aria-label="حقل"
          placeholder="حقل"
          className="ok-focus-ring rounded-(--ok-radius-control) border border-border-strong bg-background px-3 py-2 text-sm"
        />
      </div>
      <p className="text-sm text-muted-foreground">اضغط Tab لتحريك التركيز.</p>
    </div>
  );
}

const radii = ["control", "surface", "badge", "avatar", "check"] as const;

export default function FoundationExample() {
  return (
    <div className="flex flex-col items-center gap-8">
      <ul className="flex flex-wrap items-end justify-center gap-6">
        {radii.map((name) => (
          <li key={name} className="flex flex-col items-center gap-2">
            <div
              className="size-14 border border-border-strong bg-muted"
              style={{ borderRadius: `var(--ok-radius-${name})` }}
            />
            <code dir="ltr" className="text-xs text-muted-foreground">
              --ok-radius-{name}
            </code>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="ok-press ok-hover ok-focus-ring min-h-(--ok-control-lg) rounded-(--ok-radius-control) bg-primary px-4 text-sm text-primary-foreground"
      >
        <span dir="ltr" className="font-mono">
          ok-press ok-hover
        </span>
      </button>
    </div>
  );
}

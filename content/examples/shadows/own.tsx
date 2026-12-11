// The scale is plain classes on your own elements. Rest at one rung, rise to the next on hover, sink
// to `shadow-pressed` under the finger, and let --ok-dur-hover and --ok-ease-out set the pace.
// `transition-shadow` is skipped under reduced motion, and the duration is 1ms there anyway.
export default function ShadowsOwnExample() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <button
        type="button"
        className="ok-focus-ring rounded-(--ok-radius-control) border border-border bg-card px-4 py-2 text-sm shadow-xs transition-shadow duration-(--ok-dur-hover) ease-(--ok-ease-out) hover:shadow-md active:shadow-pressed motion-reduce:transition-none"
      >
        Rises and sinks
      </button>
      <div className="rounded-(--ok-radius-surface) bg-card px-4 py-2 text-sm shadow-lg">
        A notice at lg
      </div>
      <div
        data-ok-scope=""
        style={{ "--shadow-ink": "oklch(0.32 0.14 262)" } as React.CSSProperties}
        className="rounded-(--ok-radius-surface) bg-card px-4 py-2 text-sm shadow-lg"
      >
        Cast in blue
      </div>
    </div>
  );
}

const tokens = [
  "background",
  "foreground",
  "primary",
  "secondary",
  "muted",
  "accent",
  "border",
  "border-strong",
  "success",
  "warning",
  "info",
  "danger",
] as const;

export default function NeutralExample() {
  return (
    <ul className="grid grid-cols-3 gap-5 sm:grid-cols-4 md:grid-cols-6">
      {tokens.map((name) => (
        <li key={name} className="flex flex-col items-center gap-2">
          <div
            className="size-12 rounded-(--ok-radius-control) border border-border-strong"
            style={{ backgroundColor: `var(--${name})` }}
          />
          <code dir="ltr" className="text-xs text-muted-foreground">
            {name}
          </code>
        </li>
      ))}
    </ul>
  );
}

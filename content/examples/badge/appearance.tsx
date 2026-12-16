import { Badge } from "@/components/okui/badge";

const TONES = [
  ["default", "Draft"],
  ["success", "Paid"],
  ["info", "In review"],
  ["warning", "Overdue"],
  ["destructive", "Failed"],
] as const;

// `appearance` is how a tone is drawn: `solid` is a fill, `soft` a step of the fill with the tone as
// text. It follows the five variants that are a color.
export default function BadgeAppearanceExample() {
  return (
    <div className="flex flex-col gap-3">
      {(["solid", "soft"] as const).map((appearance) => (
        <div key={appearance} className="flex flex-wrap items-center gap-2">
          {TONES.map(([variant, label]) => (
            <Badge key={variant} variant={variant} appearance={appearance}>
              {label}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  );
}

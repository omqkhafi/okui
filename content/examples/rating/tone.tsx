import { Rating } from "@/components/okui/rating";

// `tone` is the color of a filled star. An empty one is always the strong border color, so the
// score reads from the shape and not only from the hue.
export default function RatingToneExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <Rating tone="default" aria-label="Default" defaultValue={4} />
      <Rating tone="warning" aria-label="Warning" defaultValue={4} />
      <Rating tone="success" aria-label="Success" defaultValue={4} />
      <Rating tone="destructive" aria-label="Destructive" defaultValue={4} />
    </div>
  );
}

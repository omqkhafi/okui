import { CircleIcon, FavouriteIcon, ThumbsUpIcon } from "@hugeicons/core-free-icons";

import { Rating } from "@/components/okui/rating";

// `icon` takes any Hugeicons icon. It fills the shape when a star is covered; a thumb is easier to
// read as an outline, so it sets `solid` off.
export default function RatingIconsExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <Rating icon={FavouriteIcon} tone="destructive" aria-label="Love" defaultValue={3} />
      <Rating icon={CircleIcon} aria-label="Rating" defaultValue={3} />
      <Rating icon={ThumbsUpIcon} solid={false} aria-label="Helpful" defaultValue={3} />
    </div>
  );
}

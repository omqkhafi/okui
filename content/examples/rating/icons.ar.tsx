import { Rating } from "@/components/okui/rating";
import { CircleIcon } from "@/lib/okui/icons/circle";
import { HeartIcon } from "@/lib/okui/icons/heart";
import { ThumbsUpIcon } from "@/lib/okui/icons/thumbs-up";

// `icon` takes any OKUI icon. It fills the shape when a star is covered; a thumb is easier to
// read as an outline, so it sets `solid` off.
export default function RatingIconsExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <Rating icon={HeartIcon} tone="destructive" aria-label="الإعجاب" defaultValue={3} />
      <Rating icon={CircleIcon} aria-label="التقييم" defaultValue={3} />
      <Rating icon={ThumbsUpIcon} solid={false} aria-label="مفيد" defaultValue={3} />
    </div>
  );
}

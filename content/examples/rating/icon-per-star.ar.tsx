import { Rating } from "@/components/okui/rating";
import { FrownIcon } from "@/lib/okui/icons/frown";
import { HeartIcon } from "@/lib/okui/icons/heart";
import { MehIcon } from "@/lib/okui/icons/meh";
import { SmileIcon } from "@/lib/okui/icons/smile";
import { ThumbsDownIcon } from "@/lib/okui/icons/thumbs-down";

const FACES = [ThumbsDownIcon, FrownIcon, MehIcon, SmileIcon, HeartIcon];

// `icon` can also be a function of a star's place, from 1. These read best as outlines, so `solid`
// is off and a covered star changes color.
export default function RatingIconPerStarExample() {
  return (
    <Rating
      icon={(index) => FACES[index - 1]!}
      solid={false}
      size="lg"
      aria-label="كيف كانت التجربة؟"
      defaultValue={4}
    />
  );
}

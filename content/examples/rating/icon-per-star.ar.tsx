import {
  AngryIcon,
  HappyIcon,
  NeutralIcon,
  Sad01Icon,
  SmileIcon,
} from "@hugeicons/core-free-icons";

import { Rating } from "@/components/okui/rating";

const FACES = [AngryIcon, Sad01Icon, NeutralIcon, SmileIcon, HappyIcon];

// `icon` can also be a function of a star's place, from 1. A face is made of lines, so `solid` is
// off and a covered star changes color.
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

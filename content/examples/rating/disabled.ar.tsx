import { Rating } from "@/components/okui/rating";

// A disabled rating can't be focused or changed, and submits nothing.
export default function RatingDisabledExample() {
  return <Rating aria-label="التقييم" defaultValue={2} disabled />;
}

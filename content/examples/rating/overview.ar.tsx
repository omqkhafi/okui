import { Rating } from "@/components/okui/rating";

// Each star is a radio, so the row has one tab stop and the arrow keys change the score. A screen
// reader hears "4 of 5 stars" from the star that is checked.
export default function RatingOverviewExample() {
  return <Rating aria-label="التقييم" defaultValue={3} />;
}

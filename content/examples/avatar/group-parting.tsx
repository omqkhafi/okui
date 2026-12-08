import { Avatar, AvatarGroup } from "@/components/okui/avatar";

const people = [
  "Ada Lovelace",
  "Grace Hopper",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Katherine Johnson",
];

// Hover an avatar: its neighbors step aside, away from it, in the direction of the page. It is CSS
// only, for a pointer that can hover, and does not happen under reduced motion.
export default function AvatarGroupPartingExample() {
  return (
    <AvatarGroup size="lg" aria-label="Design team">
      {people.map((name) => (
        <Avatar key={name} name={name} />
      ))}
    </AvatarGroup>
  );
}

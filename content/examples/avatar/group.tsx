import { Avatar, AvatarGroup } from "@/components/okui/avatar";

const people = [
  "Ada Lovelace",
  "Grace Hopper",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Katherine Johnson",
];

// The avatars overlap with logical margins, so the stack runs from the inline-start in both
// directions. A group needs a label.
export default function AvatarGroupExample() {
  return (
    <AvatarGroup aria-label="Design team">
      {people.slice(0, 4).map((name) => (
        <Avatar key={name} name={name} />
      ))}
    </AvatarGroup>
  );
}

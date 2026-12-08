import { Avatar, AvatarGroup, AvatarGroupCount } from "@/components/okui/avatar";

const people = [
  "Ada Lovelace",
  "Grace Hopper",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Katherine Johnson",
];

// "+N" always reads in one direction, so the plus stays in front of the number in an Arabic page.
export default function AvatarGroupCountExample() {
  return (
    <AvatarGroup aria-label="Design team">
      {people.slice(0, 3).map((name) => (
        <Avatar key={name} name={name} />
      ))}
      <AvatarGroupCount count={people.length - 3} />
    </AvatarGroup>
  );
}

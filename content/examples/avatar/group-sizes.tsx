import { Avatar, AvatarGroup } from "@/components/okui/avatar";

const people = [
  "Ada Lovelace",
  "Grace Hopper",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Katherine Johnson",
];

// The size of the group is the size of the avatars in it, and the overlap follows.
export default function AvatarGroupSizesExample() {
  return (
    <div className="flex flex-col gap-4">
      {(["sm", "default", "lg", "xl"] as const).map((size) => (
        <AvatarGroup key={size} size={size} aria-label="Design team">
          {people.slice(0, 4).map((name) => (
            <Avatar key={name} name={name} />
          ))}
        </AvatarGroup>
      ))}
    </div>
  );
}

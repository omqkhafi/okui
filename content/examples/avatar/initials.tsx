import { Avatar } from "@/components/okui/avatar";

const names = ["Ada Lovelace", "Linus Torvalds", "Margaret Hamilton", "Grace Hopper"];

// Two letters from the first and the last word. The whole name is the text a screen reader reads.
export default function AvatarInitialsExample() {
  return (
    <ul className="flex flex-wrap gap-6">
      {names.map((name) => (
        <li key={name} className="flex flex-col items-center gap-2">
          <Avatar size="lg" name={name} />
          <span className="text-xs text-muted-foreground">{name}</span>
        </li>
      ))}
    </ul>
  );
}

import { Avatar, AvatarGroup, AvatarGroupCount } from "@/components/okui/avatar";

const people = [
  "نورة العتيبي",
  "الجوهرة الشمري",
  "عبد الله القحطاني",
  "محمد بن سلمان",
  "ريم الدوسري",
];

// "+N" always reads in one direction, so the plus stays in front of the number in an Arabic page.
export default function AvatarGroupCountExample() {
  return (
    <AvatarGroup aria-label="فريق التصميم">
      {people.slice(0, 3).map((name) => (
        <Avatar key={name} name={name} />
      ))}
      <AvatarGroupCount count={people.length - 3} />
    </AvatarGroup>
  );
}

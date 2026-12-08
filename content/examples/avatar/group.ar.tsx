import { Avatar, AvatarGroup } from "@/components/okui/avatar";

const people = [
  "نورة العتيبي",
  "الجوهرة الشمري",
  "عبد الله القحطاني",
  "محمد بن سلمان",
  "ريم الدوسري",
];

// The avatars overlap with logical margins, so the stack runs from the inline-start in both
// directions. A group needs a label.
export default function AvatarGroupExample() {
  return (
    <AvatarGroup aria-label="فريق التصميم">
      {people.slice(0, 4).map((name) => (
        <Avatar key={name} name={name} />
      ))}
    </AvatarGroup>
  );
}

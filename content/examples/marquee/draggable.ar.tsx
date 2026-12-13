import { Marquee } from "@/components/okui/marquee";

const cards = ["واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة"];

// Drag it with a mouse, a pen or a finger. On release it carries on at the speed of your hand,
// then settles back to its own pace.
export default function MarqueeDraggableExample() {
  return (
    <Marquee label="بطاقات" draggable speed={30}>
      {cards.map((name) => (
        <div
          key={name}
          className="flex h-24 w-44 items-center justify-center rounded-(--ok-radius-surface) border border-border bg-card text-sm font-medium text-card-foreground"
        >
          {name}
        </div>
      ))}
    </Marquee>
  );
}

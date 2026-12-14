import { Button } from "@/components/okui/button";

export default function ButtonUseStretchExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="xl" stretch>
        اشترك
      </Button>
      <Button size="xl" variant="secondary" stretch>
        جرّب مجانًا
      </Button>
    </div>
  );
}

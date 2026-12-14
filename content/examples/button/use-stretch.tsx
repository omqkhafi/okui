import { Button } from "@/components/okui/button";

export default function ButtonUseStretchExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="xl" stretch>
        Subscribe
      </Button>
      <Button size="xl" variant="secondary" stretch>
        Try it free
      </Button>
    </div>
  );
}

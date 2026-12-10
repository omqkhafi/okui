import { Button } from "@/components/okui/button";

export default function ButtonStatefulStatesExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button state="idle" variant="outline">
        Save
      </Button>
      <Button state="loading" variant="outline">
        Save
      </Button>
      <Button state="success" variant="outline">
        Save
      </Button>
      <Button state="error" variant="outline">
        Save
      </Button>
    </div>
  );
}

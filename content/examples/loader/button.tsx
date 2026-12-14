import { Button } from "@/components/okui/button";
import { Loader } from "@/components/okui/loader";

// This button's own text says what is happening, so the Loader inside it takes `aria-hidden`: it
// has no role and no label, and nothing is said twice. `size="sm"` matches the 16 px icon.
export default function LoaderButtonExample() {
  return (
    <Button variant="secondary" disabled>
      <Loader size="sm" aria-hidden="true" data-icon="inline-start" />
      Saving
    </Button>
  );
}

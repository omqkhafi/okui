import { Button } from "@/components/okui/button";
import { Loader } from "@/components/okui/loader";

// The spinner is the one a pending Button shows: same size, border and speed. `size="sm"` is the
// 16 px of a default Button's icon.
export default function LoaderBesideButtonExample() {
  return (
    <div className="flex items-center gap-4">
      <Button state="loading">Save</Button>
      <Loader size="sm" />
    </div>
  );
}

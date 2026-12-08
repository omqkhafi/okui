import { Loader } from "@/components/okui/loader";

// The color is `currentColor`, so a text color sets it.
export default function LoaderColorExample() {
  return (
    <div className="flex items-center gap-6">
      <Loader />
      <Loader className="text-muted-foreground" />
      <Loader className="text-destructive" />
    </div>
  );
}

import { Loader } from "@/components/okui/loader";

// اللون هو `currentColor`، فلون النص هو الذي يحدده.
export default function LoaderColorExample() {
  return (
    <div className="flex items-center gap-6">
      <Loader />
      <Loader className="text-muted-foreground" />
      <Loader className="text-destructive" />
    </div>
  );
}

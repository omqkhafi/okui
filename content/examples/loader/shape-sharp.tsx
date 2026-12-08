import { Loader } from "@/components/okui/loader";

// Bars follow the shape presets: pills by default, square under "sharp". Dots are always round.
export default function LoaderShapeSharpExample() {
  return (
    <div data-ok-shape="sharp" className="flex items-center gap-6">
      <Loader variant="bars" size="xl" />
      <Loader variant="dots" size="xl" />
    </div>
  );
}

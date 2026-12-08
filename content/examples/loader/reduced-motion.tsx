import { Loader } from "@/components/okui/loader";

// With "Reduce motion" on in your system: the spinner turns at the Button's slow speed (2.4 s a
// turn), and dots and bars stop moving and pulse in opacity, in the same order.
export default function LoaderReducedMotionExample() {
  return (
    <div className="flex items-center gap-8">
      <Loader />
      <Loader variant="dots" />
      <Loader variant="bars" />
    </div>
  );
}

import { Loader } from "@/components/okui/loader";

// The label is hidden from the eye and read by a screen reader. It is "Loading" until you say more.
export default function LoaderLabelExample() {
  return <Loader label="Saving your changes" />;
}

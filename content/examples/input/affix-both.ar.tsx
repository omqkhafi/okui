import { Input } from "@/components/okui/input";

export default function InputAffixBothExample() {
  return <Input type="number" prefix="$" suffix="USD" aria-label="السعر" placeholder="0.00" />;
}

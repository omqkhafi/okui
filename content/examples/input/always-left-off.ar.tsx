import { Input } from "@/components/okui/input";

export default function InputAlwaysLeftOffExample() {
  return <Input type="tel" alwaysLeft={false} aria-label="الهاتف" placeholder="الهاتف" />;
}

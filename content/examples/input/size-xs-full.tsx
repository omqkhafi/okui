import { Input } from "@/components/okui/input";

export default function InputSizeXsFullExample() {
  return (
    <div className="w-full">
      <Input fullWidth size="xs" aria-label="Name" placeholder="Tiny" />
    </div>
  );
}

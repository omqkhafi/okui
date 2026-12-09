import { Input } from "@/components/okui/input";

export default function InputSearchIconDefaultExample() {
  return (
    <div className="w-full max-w-xs">
      <Input fullWidth type="search" aria-label="Search" placeholder="Search the docs" />
    </div>
  );
}

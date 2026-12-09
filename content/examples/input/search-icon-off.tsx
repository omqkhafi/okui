import { Input } from "@/components/okui/input";

export default function InputSearchIconOffExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        fullWidth
        type="search"
        icon={false}
        aria-label="Search"
        placeholder="Search the docs"
      />
    </div>
  );
}

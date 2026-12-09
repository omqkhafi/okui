import { Input } from "@/components/okui/input";

export default function InputUrlDatabaseExample() {
  return (
    <div className="w-full max-w-sm">
      <Input
        fullWidth
        type="url"
        protocols="database"
        aria-label="Connection string"
        placeholder="postgres://user:pass@host:5432/db"
      />
    </div>
  );
}

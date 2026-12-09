import { Input } from "@/components/okui/input";

export default function InputUrlRedisExample() {
  return (
    <div className="w-full max-w-sm">
      <Input
        fullWidth
        type="url"
        protocol="redis"
        protocols={["redis", "rediss"]}
        aria-label="Redis server"
        placeholder="localhost:6379"
      />
    </div>
  );
}

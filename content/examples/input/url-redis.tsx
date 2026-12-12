import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputUrlRedisExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <Input
        onValueChange={outcome} // @outcome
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

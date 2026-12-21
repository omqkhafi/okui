import { UrlInput } from "@/components/okui/url-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputUrlRedisExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <UrlInput
        onValueChange={outcome} // @outcome
        fullWidth
        protocol="redis"
        protocols={["redis", "rediss"]}
        aria-label="Redis server"
        placeholder="localhost:6379"
      />
    </div>
  );
}

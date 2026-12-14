import { Button } from "@/components/okui/button";

export default function ButtonUseLinkExample() {
  return (
    <p className="text-sm text-muted-foreground">
      Did not get the code?{" "}
      <Button variant="link" className="h-auto p-0">
        Send it again
      </Button>
    </p>
  );
}

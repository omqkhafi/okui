import { Button } from "@/components/okui/button";

export default function ButtonDestructiveNoConfirmExample() {
  return (
    <Button variant="destructive" agentConfirm={false}>
      Discard draft
    </Button>
  );
}

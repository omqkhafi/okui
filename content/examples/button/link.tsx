import { Button } from "@/components/okui/button";

export default function ButtonLinkExample() {
  return (
    <Button render={<a href="#installation" />} variant="outline">
      Jump to installation
    </Button>
  );
}

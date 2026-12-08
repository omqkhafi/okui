import { Button } from "@/components/okui/button";

export default function ButtonLinkExample() {
  return (
    <Button render={<a href="#installation" />} variant="outline">
      انتقل إلى التثبيت
    </Button>
  );
}

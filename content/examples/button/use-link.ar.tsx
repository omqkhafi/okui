import { Button } from "@/components/okui/button";

export default function ButtonUseLinkExample() {
  return (
    <p className="text-sm text-muted-foreground">
      لم يصلك الرمز؟{" "}
      <Button variant="link" className="h-auto p-0">
        أعد الإرسال
      </Button>
    </p>
  );
}

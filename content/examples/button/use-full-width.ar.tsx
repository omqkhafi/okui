import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { MailIcon } from "@/lib/okui/icons/mail";

export default function ButtonUseFullWidthExample() {
  return (
    <div className="w-full max-w-xs space-y-2">
      <Button size="lg" fullWidth>
        تسجيل الدخول
      </Button>
      <Button size="lg" variant="secondary" fullWidth>
        <Icon icon={MailIcon} data-icon="inline-start" />
        أرسل رابطًا إلى بريدي
      </Button>
    </div>
  );
}

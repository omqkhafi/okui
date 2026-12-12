import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { BellIcon } from "@/lib/okui/icons/bell";
import { CardIcon } from "@/lib/okui/icons/card";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { ShieldLockIcon } from "@/lib/okui/icons/shield-lock";
import { UserIcon } from "@/lib/okui/icons/user";
import { useOutcome } from "@/docs/outcome"; // @outcome

const rows = [
  { icon: UserIcon, title: "الملف الشخصي", description: "الاسم والصورة والنبذة", badge: "" },
  {
    icon: ShieldLockIcon,
    title: "الأمان",
    description: "كلمة المرور وتسجيل الدخول بخطوتين",
    badge: "جديد",
  },
  { icon: CardIcon, title: "الفوترة", description: "الخطة والفواتير والبطاقات", badge: "" },
];

// A settings menu. The icon at the start of each row is decoration, since the title names the row.
// The chevron at the end is directional, so `Icon` mirrors it in an Arabic page and it still
// points toward the next screen.
export default function IconContextSettingsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>الحساب</CardTitle>
        <CardDescription>أدر طريقة تسجيل دخولك وما نرسله إليك.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {rows.map((row) => (
          <Button
            key={row.title}
            variant="ghost"
            className="h-auto justify-start gap-3 py-2 text-start"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-(--ok-radius-control) bg-muted">
              <Icon icon={row.icon} />
            </span>
            <span className="flex flex-1 flex-col">
              <span className="text-sm font-medium">{row.title}</span>
              <span className="text-sm font-normal text-muted-foreground">{row.description}</span>
            </span>
            {row.badge ? <Badge variant="info">{row.badge}</Badge> : null}
            <Icon icon={ChevronRightIcon} className="text-muted-foreground" />
          </Button>
        ))}
        <Label className="px-2.5 pt-3">
          <Switch
            onCheckedChange={outcome} // @outcome
            defaultChecked
          />
          <Icon icon={BellIcon} className="text-muted-foreground" />
          إشعارات البريد الإلكتروني
        </Label>
      </CardContent>
    </Card>
  );
}

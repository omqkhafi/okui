import { Avatar } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/okui/tooltip";
import { EditIcon } from "@/lib/okui/icons/edit";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";
import { TrashIcon } from "@/lib/okui/icons/trash";

const members = [
  { name: "ليلى حسن", email: "layla@example.com", role: "المالك" },
  { name: "عمر خالد", email: "omar@example.com", role: "مشرف" },
  { name: "نورة صالح", email: "nora@example.com", role: "عضو" },
];

// A team list. The row actions are icon-only, so a tooltip names each. لا يمكن إزالة المالك:
// that button stays focusable and its tooltip says why. The info button next to the title is
// `toggleable`, so a tap shows its text on a touch screen too.
export default function TooltipContextMembersExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-1">
          الفريق
          <Tooltip toggleable type="label">
            <TooltipTrigger render={<Button size="icon-sm" variant="ghost" />}>
              <Icon icon={InfoCircleIcon} />
            </TooltipTrigger>
            <TooltipContent>كل عضو يشغل مقعدًا واحدًا. الضيوف مجانيون.</TooltipContent>
          </Tooltip>
        </CardTitle>
        <CardDescription>3 من 5 مقاعد مستخدمة</CardDescription>
        <CardAction>
          <Button size="sm" variant="secondary">
            دعوة
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-border">
          {members.map((member) => (
            <li key={member.email} className="flex items-center gap-3 py-3">
              <Avatar name={member.name} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-medium">{member.name}</span>
                <bdi className="text-sm text-muted-foreground">{member.email}</bdi>
              </div>
              <Badge variant={member.role === "المالك" ? "default" : "secondary"}>
                {member.role}
              </Badge>
              <Tooltip type="label">
                <TooltipTrigger render={<Button size="icon-sm" variant="ghost" />}>
                  <Icon icon={EditIcon} />
                </TooltipTrigger>
                <TooltipContent>تعديل {member.name}</TooltipContent>
              </Tooltip>
              {member.role === "المالك" ? (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        disabled
                        focusableWhenDisabled
                        aria-label={`إزالة ${member.name}`}
                      />
                    }
                  >
                    <Icon icon={TrashIcon} />
                  </TooltipTrigger>
                  <TooltipContent>لا يمكن إزالة المالك</TooltipContent>
                </Tooltip>
              ) : (
                <Tooltip type="label">
                  <TooltipTrigger render={<Button size="icon-sm" variant="destructive" />}>
                    <Icon icon={TrashIcon} />
                  </TooltipTrigger>
                  <TooltipContent>إزالة {member.name}</TooltipContent>
                </Tooltip>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

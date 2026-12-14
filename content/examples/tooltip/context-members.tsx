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
  { name: "Layla Hassan", email: "layla@example.com", role: "Owner" },
  { name: "Omar Khalid", email: "omar@example.com", role: "Admin" },
  { name: "Nora Saleh", email: "nora@example.com", role: "Member" },
];

// A team list. The row actions are icon-only, so a tooltip names each. The owner cannot be removed:
// that button stays focusable and its tooltip says why. The info button next to the title is
// `toggleable`, so a tap shows its text on a touch screen too.
export default function TooltipContextMembersExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-1">
          Team
          <Tooltip toggleable type="label">
            <TooltipTrigger render={<Button size="icon-sm" variant="ghost" />}>
              <Icon icon={InfoCircleIcon} />
            </TooltipTrigger>
            <TooltipContent>Each member uses one seat. Guests are free.</TooltipContent>
          </Tooltip>
        </CardTitle>
        <CardDescription>3 of 5 seats used</CardDescription>
        <CardAction>
          <Button size="sm" variant="secondary">
            Invite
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
              <Badge variant={member.role === "Owner" ? "default" : "secondary"}>
                {member.role}
              </Badge>
              <Tooltip type="label">
                <TooltipTrigger render={<Button size="icon-sm" variant="ghost" />}>
                  <Icon icon={EditIcon} />
                </TooltipTrigger>
                <TooltipContent>Edit {member.name}</TooltipContent>
              </Tooltip>
              {member.role === "Owner" ? (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        disabled
                        focusableWhenDisabled
                        aria-label={`Remove ${member.name}`}
                      />
                    }
                  >
                    <Icon icon={TrashIcon} />
                  </TooltipTrigger>
                  <TooltipContent>The owner cannot be removed</TooltipContent>
                </Tooltip>
              ) : (
                <Tooltip type="label">
                  <TooltipTrigger render={<Button size="icon-sm" variant="destructive" />}>
                    <Icon icon={TrashIcon} />
                  </TooltipTrigger>
                  <TooltipContent>Remove {member.name}</TooltipContent>
                </Tooltip>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

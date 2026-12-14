import { Button } from "@/components/okui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { LinkIcon } from "@/lib/okui/icons/link";
import { MailIcon } from "@/lib/okui/icons/mail";

export default function ButtonIconOverviewExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Invite your team</CardTitle>
        <CardDescription>They get a link to join this workspace.</CardDescription>
        <CardAction>
          <Button size="icon-sm" variant="ghost" aria-label="Copy invite link">
            <Icon icon={LinkIcon} />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Input
          className="w-full"
          type="email"
          aria-label="Email address"
          placeholder="name@company.com"
        />
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="ghost">Later</Button>
        <Button>
          <Icon icon={MailIcon} data-icon="inline-start" />
          Send invite
        </Button>
      </CardFooter>
    </Card>
  );
}

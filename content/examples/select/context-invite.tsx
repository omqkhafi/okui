"use client";

import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";

import { Avatar, AvatarFallback } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { Select, SelectContent, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
];

type Invite = { email: string; role: string | null };

// An invite panel: a new person gets a role as they are added, and each row keeps a small Select
// for changing it later.
export default function SelectContextInviteExample() {
  const outcome = useOutcome(); // @outcome
  const [role, setRole] = useState<string | null>("viewer");
  const [invites, setInvites] = useState<Invite[]>([
    { email: "hollis@example.com", role: "admin" },
    { email: "ines@example.com", role: "editor" },
  ]);
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle as="h3">Invite teammates</CardTitle>
        <CardDescription>They get an email with a link to join the workspace.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const email = String(new FormData(event.currentTarget).get("email")).trim();
            if (!email) return;
            setInvites((current) => [...current, { email, role }]);
            event.currentTarget.reset();
          }}
        >
          <Input
            onValueChange={outcome} // @outcome
            type="email"
            name="email"
            required
            aria-label="Email"
            placeholder="name@example.com"
            className="min-w-0 flex-1"
          />
          <Select items={roles} value={role} onValueChange={setRole}>
            <SelectTrigger aria-label="Role for the new member" className="w-28" />
            <SelectContent />
          </Select>
          <Button type="submit">Invite</Button>
        </form>
        <ul className="flex flex-col divide-y divide-border">
          {invites.map((invite) => (
            <li key={invite.email} className="flex items-center gap-3 py-2">
              <Avatar size="sm" name={invite.email}>
                <AvatarFallback />
              </Avatar>
              <span dir="ltr" className="min-w-0 flex-1 truncate text-sm">
                {invite.email}
              </span>
              <Select
                items={roles}
                variant="soft"
                size="sm"
                value={invite.role}
                onValueChange={(next: string | null) =>
                  setInvites((current) =>
                    current.map((item) =>
                      item.email === invite.email ? { ...item, role: next } : item,
                    ),
                  )
                }
              >
                <SelectTrigger aria-label={`Role of ${invite.email}`} className="w-28" />
                <SelectContent />
              </Select>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove ${invite.email}`}
                onClick={() =>
                  setInvites((current) => current.filter((item) => item.email !== invite.email))
                }
              >
                <Icon icon={Cancel01Icon} />
              </Button>
            </li>
          ))}
        </ul>
        {invites.length === 0 ? (
          <p className="text-sm text-muted-foreground">No one is invited yet.</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

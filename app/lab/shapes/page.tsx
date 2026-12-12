// SPDX-License-Identifier: Apache-2.0
import type { Metadata } from "next";

import { Avatar } from "@/components/okui/avatar";
import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Card } from "@/components/okui/card";
import { Checkbox } from "@/components/okui/checkbox";
import { Input } from "@/components/okui/input";
import { Skeleton } from "@/components/okui/skeleton";

export const metadata: Metadata = { title: "Shape fixtures" };

function Samples({ id }: { id: string }) {
  return (
    <div id={id} className="flex flex-wrap items-center gap-4 p-4">
      <Button data-testid="button">Button</Button>
      <Input fullWidth aria-label="Name" data-testid="input" className="w-40" />
      <Badge data-testid="badge">Badge</Badge>
      <Checkbox aria-label="Agree" data-testid="checkbox" />
      <Button data-testid="button-class" className="rounded-[3px]">
        Class
      </Button>
      <Input
        fullWidth
        aria-label="Class"
        data-testid="input-class"
        className="w-40 rounded-[3px]"
      />
      <Badge data-testid="badge-class" className="rounded-[3px]">
        Class
      </Badge>
      <Checkbox aria-label="Class" data-testid="checkbox-class" className="rounded-[3px]" />
      <Avatar name="Ada Lovelace" data-testid="avatar" />
      <Avatar name="Class" data-testid="avatar-class" className="rounded-[3px]" />
      <Skeleton data-testid="skeleton" className="h-8 w-32" />
      <Skeleton data-testid="skeleton-class" className="h-8 w-32 rounded-[3px]" />
      <Card data-testid="card" className="w-32 py-2">
        Card
      </Card>
      <Card data-testid="card-class" className="w-32 rounded-[3px] py-2">
        Class
      </Card>
    </div>
  );
}

// Every component that should follow the shape presets, twice: on the page (the spec sets the
// attribute on <html>) and in a container (the spec sets it there). It is a fixture, not a demo.
export default function Page() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 p-6">
      <h1 className="text-2xl font-semibold">Shape fixtures</h1>
      <section aria-label="Page">
        <Samples id="page-samples" />
      </section>
      <section aria-label="Container" id="shape-container">
        <Samples id="container-samples" />
      </section>
    </main>
  );
}

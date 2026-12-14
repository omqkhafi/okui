"use client";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Input } from "@/components/okui/input";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonUseOverviewExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Workspace name</CardTitle>
        <CardDescription>Everyone you invite will see this name.</CardDescription>
      </CardHeader>
      <CardContent>
        <Input className="w-full" aria-label="Workspace name" defaultValue="Design studio" />
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="ghost">Cancel</Button>
        <Button loadingText="Saving" successText="Saved" onClick={() => wait(1200)}>
          Save changes
        </Button>
      </CardFooter>
    </Card>
  );
}

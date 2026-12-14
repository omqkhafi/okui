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

export default function ButtonStatefulUseExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Display name</CardTitle>
        <CardDescription>Shown beside your comments.</CardDescription>
      </CardHeader>
      <CardContent>
        <Input className="w-full" aria-label="Display name" defaultValue="Sara Haddad" />
      </CardContent>
      <CardFooter className="justify-end">
        <Button loadingText="Saving" successText="Saved" onClick={() => wait(1500)}>
          Save
        </Button>
      </CardFooter>
    </Card>
  );
}

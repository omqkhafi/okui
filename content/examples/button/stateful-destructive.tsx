"use client";

import { Button } from "@/components/okui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulDestructiveExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Delete project</CardTitle>
        <CardDescription>Its files and history go with it.</CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        <Button
          variant="destructive"
          loadingText="Deleting"
          successText="Deleted"
          onClick={() => wait(1500)}
        >
          Delete project
        </Button>
      </CardFooter>
    </Card>
  );
}

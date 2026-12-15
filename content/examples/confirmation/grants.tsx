"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { ConfirmationGrants, type ConfirmationGrant } from "@/components/okui/confirmation";

const START: ConfirmationGrant[] = [
  { id: "read_file", name: "read_file", description: "Reads the project's files" },
  { id: "search_files", name: "search_files", description: "Searches file names and contents" },
  { id: "run_tests", name: "run_tests", description: "Runs the project's tests" },
];

// The list is yours: remove a grant when `onRevoke` or `onRevokeAll` is called.
export default function ConfirmationGrantsExample() {
  const [grants, setGrants] = useState(START);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>What was allowed for good</CardTitle>
        <CardDescription>
          Everything you chose Always allow for is listed here, and you take each permission back,
          or all of them. Taking one back makes the agent ask again.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ConfirmationGrants
          grants={grants}
          onRevoke={(grant) => setGrants((all) => all.filter((item) => item.id !== grant.id))}
          onRevokeAll={() => setGrants([])}
        />
      </CardContent>
    </Card>
  );
}

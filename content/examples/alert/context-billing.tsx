"use client";

import {
  Alert,
  AlertAction,
  AlertActions,
  AlertDescription,
  AlertTitle,
} from "@/components/okui/alert";

export default function AlertContextBillingExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-4">
      <Alert tone="warning" dismissible>
        <AlertTitle>Card expires soon</AlertTitle>
        <AlertDescription>
          Your Visa ending in 4242 expires on March 1. Update it to keep your plan.
        </AlertDescription>
        <AlertActions>
          <AlertAction>Update payment method</AlertAction>
        </AlertActions>
      </Alert>
      <div className="flex flex-col gap-1 rounded-(--ok-radius-surface) border border-border p-4 text-sm">
        <span className="font-medium">Team plan</span>
        <span className="text-muted-foreground">12 seats, billed monthly</span>
      </div>
    </div>
  );
}

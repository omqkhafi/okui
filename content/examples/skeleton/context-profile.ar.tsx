"use client";

import * as React from "react";

import { Avatar } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { Label } from "@/components/okui/label";
import { Skeleton } from "@/components/okui/skeleton";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A settings form that waits for the saved profile. Each label is a 16 px block, each field has the
// control height, and the avatar has the avatar token, so the form keeps its shape when it fills.
export default function SkeletonContextProfileExample() {
  const outcome = useOutcome(); // @outcome
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Button
        size="sm"
        variant="secondary"
        className="self-start"
        disabled={loading}
        onClick={() => setLoading(true)}
      >
        إعادة تحميل الملف الشخصي
      </Button>
      <Card aria-busy={loading}>
        <p role="status" className="sr-only">
          {loading ? "جارٍ تحميل ملفك الشخصي" : "تم تحميل الملف الشخصي"}
        </p>
        <CardHeader>
          <CardTitle>الملف الشخصي</CardTitle>
          <CardDescription>هكذا يراك الآخرون.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex flex-col gap-5">
              <Skeleton className="size-(--ok-avatar-xl) rounded-(--ok-radius-avatar)" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-(--ok-control-md) w-full" />
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-(--ok-control-md) w-full" />
              </div>
              <Skeleton className="h-5 w-40" />
            </div>
          ) : (
            <FieldGroup>
              <Avatar size="xl" name="ليلى حسن" />
              <Field name="name">
                <FieldLabel>الاسم المعروض</FieldLabel>
                <Input
                  onValueChange={(value) => outcome(value, "input")} // @outcome
                  fullWidth
                  defaultValue="ليلى حسن"
                />
              </Field>
              <Field name="email">
                <FieldLabel>البريد الإلكتروني</FieldLabel>
                <Input
                  onValueChange={(value) => outcome(value, "input 2")} // @outcome
                  fullWidth
                  type="email"
                  defaultValue="layla@example.com"
                />
                <FieldDescription>أنت وحدك ترى هذا.</FieldDescription>
              </Field>
              <Label>
                <Switch
                  onCheckedChange={(value) => outcome(value, "switch")} // @outcome
                  defaultChecked
                />
                ملف شخصي عام
              </Label>
            </FieldGroup>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

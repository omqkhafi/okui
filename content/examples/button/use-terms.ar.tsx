"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldLabel } from "@/components/okui/field";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonUseTermsExample() {
  const [accepted, setAccepted] = useState(false);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>أنشئ حسابك</CardTitle>
        <CardDescription>sara@example.com</CardDescription>
      </CardHeader>
      <CardContent>
        <Field name="terms" orientation="horizontal">
          <Checkbox checked={accepted} onCheckedChange={(value) => setAccepted(value === true)} />
          <FieldLabel>أوافق على الشروط</FieldLabel>
        </Field>
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          disabled={!accepted}
          loadingText="جارٍ الإنشاء"
          successText="تم الإنشاء"
          onClick={() => wait(1200)}
        >
          إنشاء حساب
        </Button>
      </CardFooter>
    </Card>
  );
}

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
import { Input } from "@/components/okui/input";
import { Toaster, useToaster } from "@/components/okui/toast";

export default function ButtonFocusableWhenDisabledExample() {
  const [title, setTitle] = useState("");
  // The article goes live on another page, so a toast says so.
  const toaster = useToaster();

  return (
    <>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>مقال جديد</CardTitle>
          <CardDescription id="publish-hint">
            {title ? "جاهز للنشر." : "أضف عنوانًا لتنشر."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            className="w-full"
            aria-label="العنوان"
            placeholder="العنوان"
            value={title}
            onValueChange={(value) => setTitle(value)}
          />
        </CardContent>
        <CardFooter className="justify-end">
          <Button
            disabled={!title}
            focusableWhenDisabled
            aria-describedby="publish-hint"
            onClick={() => toaster.success("نُشر المقال", { description: title })}
          >
            نشر
          </Button>
        </CardFooter>
      </Card>
      <Toaster toaster={toaster} aria-label="رسائل النشر" />
    </>
  );
}

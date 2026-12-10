"use client";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { Toaster, useToaster } from "@/components/okui/toast";

const save = (name: string) =>
  new Promise<string>((resolve, reject) =>
    setTimeout(() => (name.trim() ? resolve(name) : reject(new Error("empty"))), 1200),
  );

// A form that saves with `toast.promise`: a loading toast while it runs, then the result in the
// same toast. The success message is a function of what the promise resolved to.
export default function ToastContextSaveExample() {
  const toast = useToaster();

  return (
    <form
      className="flex max-w-sm flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const name = String(new FormData(event.currentTarget).get("name") ?? "");
        toast.promise(save(name), {
          loading: "جارٍ حفظ الملف الشخصي…",
          success: (saved) => ({ title: "حُفظ الملف الشخصي", description: saved }),
          error: { title: "تعذّر حفظ الملف الشخصي", description: "لا يمكن ترك الاسم فارغًا." },
        });
      }}
    >
      <Field>
        <FieldLabel>الاسم المعروض</FieldLabel>
        <Input name="name" fullWidth defaultValue="هلال الغانم" />
      </Field>
      <Button type="submit" className="self-start">
        حفظ
      </Button>
      <Toaster toaster={toast} />
    </form>
  );
}

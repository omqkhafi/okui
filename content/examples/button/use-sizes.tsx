import { Button } from "@/components/okui/button";

export default function ButtonUseSizesExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="xs">Filter</Button>
      <Button size="sm">Reply</Button>
      <Button>Save</Button>
      <Button size="lg">Continue</Button>
      <Button size="xl">Create account</Button>
      <Button size="2xl">Get started</Button>
    </div>
  );
}

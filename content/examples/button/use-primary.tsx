import { Button } from "@/components/okui/button";

export default function ButtonUsePrimaryExample() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button variant="ghost">Later</Button>
      <Button>Publish article</Button>
    </div>
  );
}

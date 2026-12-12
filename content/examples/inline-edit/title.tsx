import { InlineEdit } from "@/components/okui/inline-edit";

export default function InlineEditTitleExample() {
  return (
    <div className="flex w-96 max-w-full flex-col gap-1">
      <InlineEdit
        as="h1"
        label="Project name"
        variant="bare"
        size="xl"
        fullWidth
        className="text-2xl font-semibold"
        defaultValue="Atlas web app"
      />
      <p className="px-0 text-sm text-muted-foreground">
        The heading stays a heading, and the text does not move when you edit it.
      </p>
    </div>
  );
}

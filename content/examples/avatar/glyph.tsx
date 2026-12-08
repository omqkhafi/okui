import { Avatar } from "@/components/okui/avatar";

// With no name there is nothing to take letters from, so the fallback is the user glyph, never "?".
export default function AvatarGlyphExample() {
  return (
    <div className="flex items-center gap-4">
      <Avatar />
      <Avatar size="lg" />
      <Avatar size="xl" />
      <span className="text-sm text-muted-foreground">No name, no photo</span>
    </div>
  );
}

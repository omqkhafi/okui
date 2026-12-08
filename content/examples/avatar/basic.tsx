import { Avatar, AvatarFallback, AvatarImage } from "@/components/okui/avatar";

const photo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Crect width='96' height='96' fill='%233b6fd8'/%3E%3Ccircle cx='48' cy='38' r='16' fill='%23fff' opacity='.85'/%3E%3Cpath d='M16 96a32 32 0 0 1 64 0z' fill='%23fff' opacity='.85'/%3E%3C/svg%3E";

// `name` is the alt of the image, and what a screen reader reads while it loads or if it fails.
export default function AvatarBasicExample() {
  return (
    <Avatar name="Ada Lovelace">
      <AvatarImage src={photo} />
      <AvatarFallback />
    </Avatar>
  );
}

import { Avatar, AvatarFallback, AvatarImage } from "@/components/okui/avatar";

const photo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Crect width='96' height='96' fill='%233b6fd8'/%3E%3Ccircle cx='48' cy='38' r='16' fill='%23fff' opacity='.85'/%3E%3Cpath d='M16 96a32 32 0 0 1 64 0z' fill='%23fff' opacity='.85'/%3E%3C/svg%3E";

// The fallback shows while the image loads. The image fades in over 200 ms when it has loaded, and
// not at all under reduced motion.
export default function AvatarStateLoadedExample() {
  return (
    <Avatar size="lg" name="نورة العتيبي">
      <AvatarImage src={photo} />
      <AvatarFallback />
    </Avatar>
  );
}

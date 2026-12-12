import { ImageCropper } from "@/components/okui/image-cropper";

// While the picture loads the cropper is busy and shows a loader. A picture that fails shows a
// message with a Try again button, and with no `src` the cropper invites you to choose one.
export default function ImageCropperStatesExample() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-2">
      <ImageCropper
        aria-label="Photo that did not load"
        alt="Photo"
        src="/this-image-does-not-exist.png"
        size="sm"
      />
      <ImageCropper aria-label="No photo yet" alt="Photo" onFileChange={() => {}} size="sm" />
    </div>
  );
}

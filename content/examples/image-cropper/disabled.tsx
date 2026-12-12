import { ImageCropper } from "@/components/okui/image-cropper";

// `disabled` stops every change and takes the crop and the controls out of the tab order.
// `readOnly` shows a crop that someone chose: the crop area can still be reached and read, but
// nothing changes it.
const photo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7cac"/><stop offset="1" stop-color="#f2b880"/></linearGradient></defs><rect width="640" height="420" fill="url(#s)"/><circle cx="470" cy="140" r="52" fill="#fff3d6"/><path d="M0 300 150 170 260 270 380 150 520 280 640 220V420H0z" fill="#3b5b7a"/><path d="M0 350Q160 290 320 340T640 320V420H0z" fill="#2c4a3e"/><path d="M96 342V262l24-24 24 24v80z" fill="#f5e6c8"/></svg>`,
)}`;

const crop = { x: 120, y: 60, width: 320, height: 240 };

export default function ImageCropperDisabledExample() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-2">
      <ImageCropper
        aria-label="Disabled photo"
        alt="Mountains at sunset"
        src={photo}
        defaultCrop={crop}
        disabled
        size="sm"
      />
      <ImageCropper
        aria-label="Read-only photo"
        alt="Mountains at sunset"
        src={photo}
        defaultCrop={crop}
        readOnly
        size="sm"
      />
    </div>
  );
}

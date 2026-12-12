import { ImageCropper } from "@/components/okui/image-cropper";

// `grid` shows its thirds while a drag is under way (the default), always, or never. `handles` is
// all eight, none, or the positions you list, by compass point of the photo.
const photo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f7cac"/><stop offset="1" stop-color="#f2b880"/></linearGradient></defs><rect width="640" height="420" fill="url(#s)"/><circle cx="470" cy="140" r="52" fill="#fff3d6"/><path d="M0 300 150 170 260 270 380 150 520 280 640 220V420H0z" fill="#3b5b7a"/><path d="M0 350Q160 290 320 340T640 320V420H0z" fill="#2c4a3e"/><path d="M96 342V262l24-24 24 24v80z" fill="#f5e6c8"/></svg>`,
)}`;

export default function ImageCropperGridHandlesExample() {
  return (
    <div className="grid w-full gap-6 sm:grid-cols-2">
      <ImageCropper
        aria-label="Grid always shown"
        alt="Mountains at sunset"
        src={photo}
        grid="always"
        controls={false}
        size="sm"
      />
      <ImageCropper
        aria-label="Corner handles only"
        alt="Mountains at sunset"
        src={photo}
        grid={false}
        handles={["nw", "ne", "se", "sw"]}
        controls={false}
        size="sm"
      />
    </div>
  );
}

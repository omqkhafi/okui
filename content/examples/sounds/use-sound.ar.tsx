"use client";

import { Button } from "@/components/okui/button";
import { SoundProvider, useSound } from "@/lib/okui/sound";

// For a moment no component reports, `useSound` gives a play function for one sound. A press is
// silenced here so that only the copy is heard.
function CopyLink() {
  const play = useSound("copy");
  return (
    <Button
      variant="secondary"
      onClick={() => {
        void navigator.clipboard?.writeText("https://acme.app/invite/x7k2");
        play();
      }}
    >
      انسخ رابط الدعوة
    </Button>
  );
}

export default function SoundsUseSoundExample() {
  return (
    <SoundProvider sounds={{ press: false }}>
      <CopyLink />
    </SoundProvider>
  );
}

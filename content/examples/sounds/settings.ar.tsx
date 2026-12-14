"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Label } from "@/components/okui/label";
import { Slider } from "@/components/okui/slider";
import { Switch } from "@/components/okui/switch";
import { SoundProvider } from "@/lib/okui/sound";

// The provider is controlled by props, so a switch and a volume of your own are all a person needs
// to turn the sounds off or down. Keep them in your settings and in storage.
export default function SoundsSettingsExample() {
  const [enabled, setEnabled] = useState(true);
  const [volume, setVolume] = useState(60);

  return (
    <SoundProvider enabled={enabled} volume={volume / 100}>
      <div className="flex w-80 max-w-full flex-col gap-5">
        <Label>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
          أصوات الواجهة
        </Label>
        <Slider
          aria-label="مستوى الصوت"
          value={volume}
          onValueChange={(next) => setVolume(Array.isArray(next) ? (next[0] ?? 0) : next)}
          disabled={!enabled}
        />
        <Button variant="secondary">جرّب ضغطة</Button>
      </div>
    </SoundProvider>
  );
}

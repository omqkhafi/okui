"use client";

import { useState } from "react";

import type { BeamTone } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { Card, CardContent } from "@/components/okui/card";
import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { Slider } from "@/components/okui/slider";
import { Switch } from "@/components/okui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { Wave, type WaveType } from "@/components/okui/wave";

const TYPES: [WaveType, string][] = [
  ["vertical", "Vertical"],
  ["horizontal", "Horizontal"],
  ["diagonal", "Diagonal"],
  ["center", "Center"],
];

const TONES: [BeamTone, string][] = [
  ["colorful", "Colorful"],
  ["mono", "Mono"],
  ["ocean", "Ocean"],
  ["sunset", "Sunset"],
  ["candy", "Candy"],
  ["gold", "Gold"],
];

// Press anywhere on the button: the wave starts under the finger.
export default function WavePlaygroundExample() {
  const [type, setType] = useState<WaveType>("vertical");
  const [tone, setTone] = useState<BeamTone>("colorful");
  const [follow, setFollow] = useState(true);
  const [strength, setStrength] = useState(1);
  const [duration, setDuration] = useState(900);
  const [second, setSecond] = useState(false);

  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col gap-4">
        <div className="rounded-(--ok-radius-surface)">
          <Wave
            screen={second ? "second" : "first"}
            type={type}
            tone={tone}
            follow={follow}
            strength={strength}
            duration={duration}
          >
            <div className="flex flex-col gap-3 p-5">
              <p className="text-lg font-semibold">{second ? "Report sent" : "Weekly report"}</p>
              <p className="text-muted-foreground">
                {second ? "Your team has it now." : "Twelve changes, ready to share."}
              </p>
              <Button size="lg" fullWidth onClick={() => setSecond(!second)}>
                Play
              </Button>
            </div>
          </Wave>
        </div>
        <ToggleGroup
          aria-label="Type"
          className="flex-wrap"
          value={[type]}
          onValueChange={(next) => next[0] && setType(next[0] as WaveType)}
        >
          {TYPES.map(([value, name]) => (
            <ToggleGroupItem key={value} value={value}>
              {name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup
          aria-label="Tone"
          className="flex-wrap"
          value={[tone]}
          onValueChange={(next) => next[0] && setTone(next[0] as BeamTone)}
        >
          {TONES.map(([value, name]) => (
            <ToggleGroupItem key={value} value={value}>
              {name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Label>
          <Switch checked={follow} onCheckedChange={setFollow} />
          Start where pressed
        </Label>
        <Field>
          <FieldLabel>Bend</FieldLabel>
          <Slider
            min={0}
            max={2}
            step={0.25}
            showValue
            value={strength}
            onValueChange={(next) => setStrength(next as number)}
          />
        </Field>
        <Field>
          <FieldLabel>Milliseconds</FieldLabel>
          <Slider
            min={500}
            max={2400}
            step={100}
            showValue
            value={duration}
            onValueChange={(next) => setDuration(next as number)}
          />
        </Field>
      </CardContent>
    </Card>
  );
}

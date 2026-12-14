"use client";

import { useState } from "react";

import type { BeamTone } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { Card, CardContent } from "@/components/okui/card";
import { Field, FieldLabel } from "@/components/okui/field";
import { Label } from "@/components/okui/label";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { Slider } from "@/components/okui/slider";
import { Switch } from "@/components/okui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { Wave, type WaveType } from "@/components/okui/wave";

const TYPES: [WaveType, string][] = [
  ["vertical", "رأسي"],
  ["horizontal", "أفقي"],
  ["diagonal", "قطري"],
  ["center", "من المركز"],
];

const TONES: [BeamTone, string][] = [
  ["colorful", "ملوّن"],
  ["mono", "أحادي"],
  ["ocean", "محيط"],
  ["sunset", "غروب"],
  ["candy", "حلوى"],
  ["gold", "ذهب"],
];

// Press anywhere on the button: the wave starts under the finger.
export default function WavePlaygroundArExample() {
  const [type, setType] = useState<WaveType>("vertical");
  const [tone, setTone] = useState<BeamTone>("colorful");
  const [follow, setFollow] = useState(true);
  const [strength, setStrength] = useState(1);
  const [duration, setDuration] = useState(900);
  const [second, setSecond] = useState(false);

  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col gap-4">
        <div className="rounded-(--ok-radius-surface) bg-muted/50">
          <Wave
            screen={second ? "second" : "first"}
            type={type}
            tone={tone}
            follow={follow}
            strength={strength}
            duration={duration}
          >
            <div className="flex flex-col gap-3 p-5">
              <p className="text-lg font-semibold">{second ? "أُرسل التقرير" : "تقرير الأسبوع"}</p>
              <p className="text-muted-foreground">
                {second ? "وصل إلى فريقك." : "اثنا عشر تغييرًا جاهزة للمشاركة."}
              </p>
              <Button size="lg" fullWidth onClick={() => setSecond(!second)}>
                شغّل
              </Button>
            </div>
          </Wave>
        </div>
        <Field>
          <FieldLabel>النوع</FieldLabel>
          <Segmented value={type} onValueChange={(next) => next && setType(next as WaveType)}>
            {TYPES.map(([value, name]) => (
              <SegmentedItem key={value} value={value}>
                {name}
              </SegmentedItem>
            ))}
          </Segmented>
        </Field>
        <ToggleGroup
          aria-label="اللون"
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
          ابدأ من موضع الضغط
        </Label>
        <Field>
          <FieldLabel>الانحناء</FieldLabel>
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
          <FieldLabel>بالملي ثانية</FieldLabel>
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

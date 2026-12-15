import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { VoiceOrb } from "@/components/okui/voice-orb";

// يثبّتها `active={false}` ويُبقيها في الصفحة. وأعطها `aria-label` حين تكون العلامة الوحيدة على الحالة.
export default function VoiceOrbStatesExample() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>هادئة، تتحدث، متوقفة</CardTitle>
        <CardDescription>بلا مستوى تتنفس. ومطفأةً تستقر وتثبت.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-4 py-4 text-center text-sm text-muted-foreground">
        <div className="flex flex-col items-center gap-6">
          <VoiceOrb aria-label="هادئة، تنتظر صوتًا" className="my-3" />
          <span>هادئة</span>
        </div>
        <div className="flex flex-col items-center gap-6">
          <VoiceOrb activity={0.75} aria-label="تتحدث" className="my-3" />
          <span>تتحدث</span>
        </div>
        <div className="flex flex-col items-center gap-6">
          <VoiceOrb active={false} aria-label="متوقفة" className="my-3" />
          <span>متوقفة</span>
        </div>
      </CardContent>
    </Card>
  );
}

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Voice } from "@/components/okui/voice";

export default function VoiceTypesExample() {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>كرة وحلقة وأحادية</CardTitle>
        <CardDescription>
          الخصائص نفسها ترسم الثلاثة. والأحادية حلقة بلون النص بلا توهج.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-4 py-4 text-center text-sm text-muted-foreground">
        <div className="flex flex-col items-center gap-3">
          <Voice type="orb" activity={0.45} />
          <span>كرة</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <Voice type="ring" activity={0.45} />
          <span>حلقة</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <Voice type="mono" activity={0.45} />
          <span>أحادية</span>
        </div>
      </CardContent>
    </Card>
  );
}

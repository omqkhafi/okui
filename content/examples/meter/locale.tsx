import { Meter } from "@/components/okui/meter";

// locale sets the digits and the separators. Without it the language of the page is used, written
// with Western digits; here one meter is German and one writes Arabic-Indic digits.
export default function MeterLocaleExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-5">
      <Meter
        value={0.4}
        max={1}
        format={{ style: "percent" }}
        locale="de-DE"
        label="Auslastung"
        showValue
      />
      <Meter
        value={0.4}
        max={1}
        format={{ style: "percent" }}
        locale="ar-EG"
        label="Arabic-Indic digits"
        showValue
      />
    </div>
  );
}

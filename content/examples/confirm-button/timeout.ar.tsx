import { ConfirmButton } from "@/components/okui/confirm-button";

// An unanswered question goes back to rest after `timeout`. The bar counts it down, and waits while
// the pointer rests on the control. `timeout={false}` keeps the question until it is answered.
export default function ConfirmButtonTimeoutExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ConfirmButton
        variant="secondary"
        timeout={4000}
        timeoutProgress
        label="تسجيل الخروج (٤ ث)"
        prompt="تسجيل الخروج من كل الأجهزة؟"
      />
      <ConfirmButton
        variant="secondary"
        timeout={false}
        label="تسجيل الخروج (بلا مهلة)"
        prompt="تسجيل الخروج من كل الأجهزة؟"
      />
    </div>
  );
}

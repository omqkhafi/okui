// Three classes make a plain element answer a hand. It brightens under a pointer (and only where
// there is one, so a touch screen never keeps a hover), sinks while it is pressed, and shows a ring
// for the keyboard. Each reads a token, so one change retimes every control that has them.
export default function MicroClassesExample() {
  return (
    <button
      type="button"
      className="ok-hover ok-press ok-focus-ring h-10 rounded-(--ok-radius-control) bg-primary px-5 text-sm font-medium text-primary-foreground"
    >
      أضف إلى السلة
    </button>
  );
}

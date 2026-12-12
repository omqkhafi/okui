import { Icon } from "@/components/okui/icon";

// An element of your own goes inside Icon: an icon of another library, or an inline svg like this
// one. It takes the size, the color and the stroke token. With a library it reads
// `<Icon><Search /></Icon>`, and OKUI imports none of them.
function Spark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round">
      <path d="M12 3l1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8z" strokeLinejoin="round" />
      <path d="M19 17v4M17 19h4" />
    </svg>
  );
}

export default function IconCustomExample() {
  return (
    <div className="flex items-center gap-6">
      <Icon size={32}>
        <Spark />
      </Icon>
      <Icon size={32} strokeWidth={2.5} className="text-primary">
        <Spark />
      </Icon>
      <span className="flex items-center gap-2 text-sm">
        <Icon>
          <Spark />
        </Icon>
        Generate a summary
      </span>
    </div>
  );
}

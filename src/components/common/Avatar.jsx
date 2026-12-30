import { getInitials } from "../../utils/formatters";

const TONES = [
  "bg-[#FFF3EF] text-[#D94118]",
  "bg-emerald-50 text-emerald-800",
  "bg-neutral-100 text-neutral-800",
  "bg-amber-50 text-amber-800",
];

function toneIndex(str = "") {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % TONES.length;
  }
  return Math.abs(hash);
}

export default function Avatar({ name = "", email = "", size = "md", src }) {
  const sizeClass =
    size === "sm"
      ? "w-8 h-8 text-[11px]"
      : size === "lg"
        ? "w-12 h-12 text-sm"
        : "w-9 h-9 text-xs";

  if (src) {
    return (
      <img
        src={src}
        alt={name || email}
        className={`${sizeClass} rounded-full object-cover shrink-0 border border-neutral-200/80`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} ${
        TONES[toneIndex(email || name)]
      } rounded-full flex items-center justify-center font-bold shrink-0 border border-black/5`}
    >
      {getInitials(name, email)}
    </div>
  );
}

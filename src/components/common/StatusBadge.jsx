export default function StatusBadge({ label, className = "" }) {
  return (
    <span
      className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap ${className}`}
    >
      {label}
    </span>
  );
}

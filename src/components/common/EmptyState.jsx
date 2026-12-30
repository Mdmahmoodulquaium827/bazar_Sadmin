export default function EmptyState({
  icon: Icon,
  title = "No records found",
  description = "Try adjusting your search or filter criteria.",
  action,
}) {
  return (
    <div className="py-12 px-4 text-center flex flex-col items-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-neutral-100 border border-neutral-200/70 flex items-center justify-center text-neutral-400 mb-3">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h3 className="text-sm font-bold text-neutral-900">{title}</h3>
      <p className="text-xs text-neutral-500 mt-1 max-w-sm">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

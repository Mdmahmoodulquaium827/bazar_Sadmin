import { Image as ImageIcon } from "lucide-react";

export default function ImageUrlInput({ label, value, onChange, required = false, placeholder }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center overflow-hidden shrink-0">
          {value ? (
            <img
              src={value}
              alt=""
              className="w-full h-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <ImageIcon className="w-4 h-4 text-neutral-400" />
          )}
        </div>
        <input
          type="url"
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || "https://example.com/product.jpg"}
          className="flex-1 min-w-0 rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:bg-white focus:border-[#F04E23] transition"
        />
      </div>
    </div>
  );
}

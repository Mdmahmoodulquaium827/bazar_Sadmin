import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowRight } from "lucide-react";
import { ALL_NAV_ITEMS } from "../../constants/navigation";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";

export default function CommandSearchModal({ open, onClose }) {
  const [query, setQuery] = useState("");
  const { permissions } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = ALL_NAV_ITEMS.filter((item) => {
    if (item.permission && !permissions?.[item.permission]) return false;
    const term = query.trim().toLowerCase();
    const localizedLabel = t(item.labelKey).toLowerCase();
    const localizedSection = t(item.sectionKey).toLowerCase();
    return (
      !term ||
      item.label.toLowerCase().includes(term) ||
      localizedLabel.includes(term) ||
      item.section.toLowerCase().includes(term) ||
      localizedSection.includes(term)
    );
  });

  const handleSelect = (to) => {
    navigate(to);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-neutral-950/45 backdrop-blur-xs flex items-start justify-center pt-[14vh] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-neutral-200/80 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-neutral-100">
          <Search className="w-4 h-4 text-neutral-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("brand.jumpPlaceholder")}
            className="flex-1 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none bg-transparent"
          />
          <kbd className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500 border border-neutral-200">
            ESC
          </kbd>
        </div>

        <div className="max-h-72 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="text-xs text-neutral-500 text-center py-6">
              {t("brand.noMatchingPages")}
            </p>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => handleSelect(item.to)}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-[#FFF3EF] text-left group transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-neutral-100 group-hover:bg-white flex items-center justify-center text-neutral-600 group-hover:text-[#F04E23] shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-900 truncate">
                        {t(item.labelKey)}
                      </p>
                      <p className="text-[11px] text-neutral-400">
                        {t(item.sectionKey)}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-neutral-300 group-hover:text-[#F04E23]" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

import { useLanguage } from "../../context/LanguageContext";

export default function LanguageSwitcher({ className = "" }) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className={`flex items-center gap-1 bg-neutral-100 p-0.5 rounded-lg shrink-0 ${className}`}
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition cursor-pointer ${
          lang === "en"
            ? "bg-white text-neutral-950 shadow-xs"
            : "text-neutral-500 hover:text-neutral-800"
        }`}
      >
        ENG
      </button>
      <button
        type="button"
        onClick={() => setLang("bn")}
        aria-pressed={lang === "bn"}
        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition cursor-pointer ${
          lang === "bn"
            ? "bg-white text-neutral-950 shadow-xs"
            : "text-neutral-500 hover:text-neutral-800"
        }`}
      >
        BNG
      </button>
    </div>
  );
}

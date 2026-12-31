import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import { ENV } from "../../config/env";
import { adminApi } from "../../api/adminApi";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { getRoleLabel } from "../../i18n/translations";
import Avatar from "../../components/common/Avatar";
import LanguageSwitcher from "../../components/common/LanguageSwitcher";

export default function SettingsPage() {
  const { profile, role, autoRefresh, setAutoRefresh, logout } = useAuth();
  const { lang, t } = useLanguage();
  const [health, setHealth] = useState({
    status: "checking",
    message: t("settings.checking"),
  });

  const checkHealth = async () => {
    setHealth({ status: "checking", message: t("settings.checking") });
    try {
      const res = await adminApi.getHealth();
      setHealth({
        status: "online",
        message: res.message || "API is healthy",
      });
    } catch (err) {
      setHealth({
        status: "offline",
        message: err.message || "Backend unreachable",
      });
    }
  };

  useEffect(() => {
    checkHealth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
          {t("settings.title")}
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          {t("settings.subtitle")}
        </p>
      </div>

      {/* Language Preference Card */}
      <section className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-neutral-950">
            {t("settings.languageTitle")}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t("settings.languageSub")}
          </p>
        </div>
        <LanguageSwitcher />
      </section>

      {/* Backend Health Card */}
      <section className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-neutral-950">
              {t("settings.apiTitle")}
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">{ENV.API_URL}</p>
          </div>
          <button
            type="button"
            onClick={checkHealth}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-xs font-semibold text-neutral-700 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> {t("settings.testConn")}
          </button>
        </div>

        <div
          className={`mt-4 p-3 rounded-xl flex items-center gap-2 text-xs font-semibold ${
            health.status === "online"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
              : health.status === "offline"
                ? "bg-rose-50 text-rose-700 border border-rose-200/70"
                : "bg-neutral-100 text-neutral-600"
          }`}
        >
          {health.status === "online" ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {health.message}
        </div>
      </section>

      {/* Live Polling Preference */}
      <section className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-neutral-950">
            {t("settings.pollingTitle")}
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t("settings.pollingSub")}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={autoRefresh}
          onClick={() => setAutoRefresh((prev) => !prev)}
          className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
            autoRefresh ? "bg-[#F04E23]" : "bg-neutral-200"
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform mt-0.5 ${
              autoRefresh ? "translate-x-5.5" : "translate-x-0.5"
            }`}
          />
        </button>
      </section>

      {/* Account */}
      <section className="bg-white border border-neutral-200/80 rounded-2xl p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar name={profile?.name} email={profile?.email} size="lg" />
          <div>
            <p className="text-sm font-bold text-neutral-950">
              {profile?.name || "Admin"}
            </p>
            <p className="text-xs text-neutral-500">{profile?.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-[#F04E23] text-white text-[10px] font-semibold">
              {getRoleLabel(role, lang)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
        >
          {t("brand.signOut")}
        </button>
      </section>
    </div>
  );
}

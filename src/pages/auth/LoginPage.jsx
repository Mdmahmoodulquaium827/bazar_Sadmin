import { useEffect, useState } from "react";
import { ShieldCheck, LogOut, RefreshCw, Clock, ShieldX } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import LanguageSwitcher from "../../components/common/LanguageSwitcher";
import bazarLogo from "../../assets/images/bazar-logo.ico";

export default function LoginPage() {
  const {
    firebaseUser,
    profile,
    isAdmin,
    sadminAccessStatus,
    hasAdmin,
    authError,
    setAuthError,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    bootstrapAsAdmin,
    requestAccess,
    refreshProfile,
    logout,
  } = useAuth();
  const { t } = useLanguage();

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!firebaseUser || isAdmin || !hasAdmin || sadminAccessStatus !== "pending") {
      return;
    }
    const timer = setInterval(() => {
      refreshProfile();
    }, 10000);
    return () => clearInterval(timer);
  }, [firebaseUser, isAdmin, hasAdmin, sadminAccessStatus, refreshProfile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setAuthError("");
    try {
      if (mode === "login") {
        await loginWithEmail(form.email.trim(), form.password);
      } else {
        await registerWithEmail(form.name.trim(), form.email.trim(), form.password);
      }
    } catch (err) {
      setAuthError(err.message || "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setSubmitting(true);
    setAuthError("");
    try {
      await loginWithGoogle();
    } catch (err) {
      setAuthError(err.message || "Google sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBootstrap = async () => {
    setSubmitting(true);
    setAuthError("");
    try {
      await bootstrapAsAdmin();
    } catch (err) {
      setAuthError(err.message || "Could not bootstrap admin account.");
    } finally {
      setSubmitting(false);
    }
  };

  if (firebaseUser && !profile && authError) {
    return (
      <div className="min-h-screen bg-[#F6F6F7] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_8px_32px_rgba(15,23,42,0.06)]">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <RefreshCw className="w-6 h-6" />
            </div>
            <LanguageSwitcher />
          </div>

          <h1 className="text-xl font-extrabold text-neutral-950">
            {t("auth.connErrorTitle")}
          </h1>
          <p className="text-sm text-neutral-500 mt-1.5 leading-relaxed">
            {t("auth.connErrorDesc")} ({firebaseUser.email})
          </p>

          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {authError}
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={submitting}
              onClick={refreshProfile}
              className="w-full py-3 rounded-xl bg-[#F04E23] hover:bg-[#D94118] text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> {t("auth.retryConn")}
            </button>

            <button
              type="button"
              onClick={logout}
              className="w-full py-2.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> {t("brand.signOut")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (firebaseUser && !isAdmin) {
    const isRejected = hasAdmin && sadminAccessStatus === "rejected";
    const isPending = hasAdmin && !isRejected;

    const handleRequestAgain = async () => {
      setSubmitting(true);
      setAuthError("");
      try {
        await requestAccess();
      } catch (err) {
        setAuthError(err.message || "Could not submit access request.");
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#F6F6F7] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_8px_32px_rgba(15,23,42,0.06)]">
          <div className="flex items-start justify-between mb-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                isRejected
                  ? "bg-rose-50 text-rose-600"
                  : isPending
                    ? "bg-amber-50 text-amber-600"
                    : "bg-[#FFF3EF] text-[#F04E23]"
              }`}
            >
              {isRejected ? (
                <ShieldX className="w-6 h-6" />
              ) : isPending ? (
                <Clock className="w-6 h-6" />
              ) : (
                <ShieldCheck className="w-6 h-6" />
              )}
            </div>
            <LanguageSwitcher />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-extrabold text-neutral-950">
              {!hasAdmin
                ? t("auth.bootstrapTitle")
                : isRejected
                  ? t("auth.declinedTitle")
                  : t("auth.waitingTitle")}
            </h1>
            {isPending && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200/70">
                {t("auth.pendingBadge")}
              </span>
            )}
          </div>

          <p className="text-sm text-neutral-500 mt-1.5 leading-relaxed">
            {!hasAdmin
              ? t("auth.bootstrapDesc")
              : isRejected
                ? t("auth.declinedDesc")
                : t("auth.waitingDesc")}
          </p>
          <p className="text-xs font-semibold text-neutral-800 mt-2">
            {firebaseUser.email}
          </p>

          {authError && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {authError}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2.5">
            {!hasAdmin ? (
              <button
                type="button"
                disabled={submitting}
                onClick={handleBootstrap}
                className="w-full py-3 rounded-xl bg-[#F04E23] hover:bg-[#D94118] disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
              >
                {submitting ? t("auth.grantingAdmin") : t("auth.becomeFirstAdmin")}
              </button>
            ) : isRejected ? (
              <button
                type="button"
                disabled={submitting}
                onClick={handleRequestAgain}
                className="w-full py-3 rounded-xl bg-[#F04E23] hover:bg-[#D94118] disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
              >
                {submitting ? t("auth.submitting") : t("auth.requestAgain")}
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={refreshProfile}
                className="w-full py-3 rounded-xl bg-[#F04E23] hover:bg-[#D94118] text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" /> {t("auth.checkApproval")}
              </button>
            )}

            <button
              type="button"
              onClick={logout}
              className="w-full py-2.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> {t("brand.signOut")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F6F7] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_8px_32px_rgba(15,23,42,0.06)]">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <img
              src={bazarLogo}
              alt="Bazar Logo"
              className="w-10 h-10 object-contain rounded-xl shrink-0"
            />
            <div>
              <h1 className="text-lg font-extrabold text-neutral-950 leading-tight">
                {t("brand.portal")}
              </h1>
              <p className="text-xs text-neutral-400">
                {t("brand.subtitle")}
              </p>
            </div>
          </div>
          <LanguageSwitcher />
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F6F6F7] rounded-xl mb-5">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setAuthError("");
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === "login"
                ? "bg-white text-neutral-950 shadow-xs"
                : "text-neutral-500 hover:text-neutral-800"
            }`}
          >
            {t("auth.signInTab")}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setAuthError("");
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === "register"
                ? "bg-white text-neutral-950 shadow-xs"
                : "text-neutral-500 hover:text-neutral-800"
            }`}
          >
            {t("auth.createTab")}
          </button>
        </div>

        {authError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                {t("auth.fullName")}
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23] transition"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              {t("auth.emailLabel")}
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="admin@bazar.com"
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23] transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              {t("auth.passwordLabel")}
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23] transition"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#F04E23] hover:bg-[#D94118] disabled:opacity-60 text-white text-sm font-semibold shadow-xs transition cursor-pointer"
          >
            {submitting
              ? t("auth.pleaseWait")
              : mode === "login"
                ? t("auth.signInBtn")
                : t("auth.createBtn")}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-[11px] text-neutral-400">
          <span className="flex-1 border-t border-neutral-200" />
          <span>{t("auth.or")}</span>
          <span className="flex-1 border-t border-neutral-200" />
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogle}
          className="w-full py-2.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-800 text-sm font-semibold transition cursor-pointer"
        >
          {t("auth.googleBtn")}
        </button>
      </div>
    </div>
  );
}

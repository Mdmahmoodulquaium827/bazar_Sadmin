import { useState } from "react";
import { ShieldCheck, LogOut, RefreshCw } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const {
    firebaseUser,
    profile,
    isAdmin,
    hasAdmin,
    authError,
    setAuthError,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    bootstrapAsAdmin,
    refreshProfile,
    logout,
  } = useAuth();

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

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

  // Signed in, but backend could not be reached
  if (firebaseUser && !profile && authError) {
    return (
      <div className="min-h-screen bg-[#F6F6F7] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_8px_32px_rgba(15,23,42,0.06)]">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
            <RefreshCw className="w-6 h-6" />
          </div>

          <h1 className="text-xl font-extrabold text-neutral-950">
            Backend Connection Error
          </h1>
          <p className="text-sm text-neutral-500 mt-1.5 leading-relaxed">
            You are signed in as{" "}
            <strong className="text-neutral-900">{firebaseUser.email}</strong>,
            but Bazar Sadmin could not connect to the backend API. Make sure{" "}
            <code className="px-1.5 py-0.5 rounded bg-neutral-100 text-xs">
              bazar_backend
            </code>{" "}
            is running (or restart{" "}
            <code className="px-1.5 py-0.5 rounded bg-neutral-100 text-xs">
              npm run dev
            </code>{" "}
            on port <code className="text-xs">5000</code> so the latest CORS and
            API updates load).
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
              <RefreshCw className="w-4 h-4" /> Retry Connection
            </button>

            <button
              type="button"
              onClick={logout}
              className="w-full py-2.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Signed in, but not yet admin
  if (firebaseUser && !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F6F6F7] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_8px_32px_rgba(15,23,42,0.06)]">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF3EF] text-[#F04E23] flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>

          <h1 className="text-xl font-extrabold text-neutral-950">
            {!hasAdmin ? "Initial Admin Setup" : "Admin Access Required"}
          </h1>
          <p className="text-sm text-neutral-500 mt-1.5 leading-relaxed">
            {!hasAdmin ? (
              <>
                No admin account exists in MongoDB yet. Claim the first admin
                role for{" "}
                <strong className="text-neutral-900">{firebaseUser.email}</strong>{" "}
                to open Bazar Sadmin.
              </>
            ) : (
              <>
                You are signed in as{" "}
                <strong className="text-neutral-900">{firebaseUser.email}</strong>{" "}
                with role{" "}
                <strong className="text-neutral-900">
                  {profile?.role || "customer"}
                </strong>
                . Ask an existing admin to promote you or run{" "}
                <code className="px-1.5 py-0.5 rounded bg-neutral-100 text-xs">
                  npm run make-admin -- {firebaseUser.email}
                </code>{" "}
                in <code className="text-xs">bazar_backend</code>.
              </>
            )}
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
                {submitting ? "Granting Admin Access..." : "Become First Admin"}
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={refreshProfile}
                className="w-full py-3 rounded-xl bg-[#F04E23] hover:bg-[#D94118] text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" /> Check Role Again
              </button>
            )}

            <button
              type="button"
              onClick={logout}
              className="w-full py-2.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F6F7] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-neutral-200/80 rounded-2xl p-6 sm:p-8 shadow-[0_8px_32px_rgba(15,23,42,0.06)]">
        {/* Brand */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F04E23] to-[#D94118] text-white flex items-center justify-center font-extrabold text-lg shadow-[0_4px_14px_rgba(240,78,35,0.28)]">
            B
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-neutral-950 leading-tight">
              Bazar Sadmin
            </h1>
            <p className="text-xs text-neutral-400">
              Business Operations Platform
            </p>
          </div>
        </div>

        {/* Mode toggle */}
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
            Sign In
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
            Create Account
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
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your Name"
                className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23] transition"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Email Address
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
              Password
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
              ? "Please wait..."
              : mode === "login"
                ? "Sign In to Sadmin"
                : "Create Admin Account"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-[11px] text-neutral-400">
          <span className="flex-1 border-t border-neutral-200" />
          <span>or</span>
          <span className="flex-1 border-t border-neutral-200" />
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogle}
          className="w-full py-2.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-800 text-sm font-semibold transition cursor-pointer"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}

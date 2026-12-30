import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  Search,
  LogOut,
  ExternalLink,
  HelpCircle,
} from "lucide-react";
import { NAV_SECTIONS, ALL_NAV_ITEMS } from "../constants/navigation";
import { ENV } from "../config/env";
import { useAuth } from "../context/AuthContext";
import Avatar from "../components/common/Avatar";
import CommandSearchModal from "../components/common/CommandSearchModal";

export default function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const { profile, firebaseUser, logout } = useAuth();
  const location = useLocation();

  const currentNav =
    ALL_NAV_ITEMS.find((item) => location.pathname.startsWith(item.to)) ||
    ALL_NAV_ITEMS[2];
  const CurrentIcon = currentNav?.icon;

  const displayName =
    profile?.name || firebaseUser?.displayName || "Admin User";
  const displayEmail =
    profile?.email || firebaseUser?.email || "admin@bazar.com";

  // Keyboard shortcut Cmd+K / Ctrl+K
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const renderSidebarContent = (onNavigate) => (
    <div className="flex flex-col h-full">
      {/* Brand header */}
      <div className="flex items-center gap-3 px-4 pt-5 pb-4">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F04E23] to-[#D94118] text-white flex items-center justify-center font-extrabold text-base shadow-[0_4px_12px_rgba(240,78,35,0.28)] shrink-0">
          B
        </div>
        <div className="min-w-0">
          <p className="text-sm font-extrabold text-neutral-950 leading-tight truncate">
            Bazar Sadmin
          </p>
          <p className="text-[11px] text-neutral-400 truncate">
            Business Operations Platform
          </p>
        </div>
      </div>

      {/* Quick Search Trigger */}
      <div className="px-3 mb-4">
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            setCmdOpen(true);
          }}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F6F6F7] hover:bg-neutral-200/60 border border-neutral-200/70 text-neutral-400 text-xs transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            Search...
          </span>
          <kbd className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white border border-neutral-200 text-neutral-500">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-5 no-scrollbar">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="px-2.5 mb-1.5 text-[10px] font-bold tracking-wider uppercase text-neutral-400">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] transition-colors ${
                        isActive
                          ? "bg-[#FFF3EF] text-[#D94118] font-semibold"
                          : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 font-medium"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? "text-[#F04E23]" : "text-neutral-400"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Storefront shortcut + User Profile Footer */}
      <div className="p-3 mt-3 border-t border-neutral-100 space-y-2">
        <a
          href={ENV.STOREFRONT_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50/70 hover:bg-emerald-50 text-emerald-800 text-xs font-semibold transition"
        >
          <span>View Storefront</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>

        <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-neutral-50 transition">
          <Avatar name={displayName} email={displayEmail} size="md" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-neutral-950 truncate">
              {displayName}
            </p>
            <p className="text-[11px] text-neutral-400 truncate">
              {displayEmail}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F6F7] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[244px] xl:w-[256px] shrink-0 bg-white border-r border-neutral-200/80 lg:sticky lg:top-0 lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-neutral-950/45 backdrop-blur-xs flex"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="w-[270px] max-w-[82vw] bg-white h-full shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-4 right-3 w-8 h-8 rounded-lg bg-neutral-100 text-neutral-600 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {renderSidebarContent(() => setDrawerOpen(false))}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar (matches Demo Mobile Design) */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200/80 px-3.5 py-2.5 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="w-9 h-9 rounded-xl border border-neutral-200 bg-white flex items-center justify-center text-neutral-800 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <span className="w-6 h-6 rounded-lg bg-[#F04E23] text-white flex items-center justify-center text-xs font-extrabold">
                B
              </span>
              <span className="text-sm font-bold text-neutral-950 truncate">
                Bazar Sadmin
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                aria-label="Quick help and search"
                className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              <Avatar name={displayName} email={displayEmail} size="sm" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F6F6F7] border border-neutral-200/70 text-neutral-400 text-xs cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              Search...
            </span>
            <kbd className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white border border-neutral-200 text-neutral-500">
              ⌘K
            </kbd>
          </button>
        </header>

        {/* Active Page */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-7 py-4 sm:py-6">
          {/* Desktop Breadcrumb Row */}
          {CurrentIcon && (
            <div className="hidden lg:flex items-center gap-2 text-xs text-neutral-500 mb-1">
              <CurrentIcon className="w-3.5 h-3.5 text-neutral-400" />
              <span>{currentNav.label}</span>
            </div>
          )}
          <Outlet />
        </main>
      </div>

      <CommandSearchModal open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}

import { useState } from "react";
import { ShieldCheck, Search } from "lucide-react";
import Avatar from "../../components/common/Avatar";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import { ROLE_META } from "../../constants/statuses";
import { useAuth } from "../../context/AuthContext";
import { useDebounce } from "../../hooks/useDebounce";
import {
  useCustomersQuery,
  useUpdateUserRoleMutation,
} from "../../hooks/useAdminQueries";

export default function StaffPage() {
  const { profile } = useAuth();
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState("");
  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useCustomersQuery({
    page: 1,
    limit: 50,
    search: debouncedSearch || undefined,
  });

  const updateRoleMutation = useUpdateUserRoleMutation();
  const users = data?.data || [];

  const handleToggleRole = async (user) => {
    const nextRole = user.role === "admin" ? "customer" : "admin";
    setFeedback("");
    try {
      await updateRoleMutation.mutateAsync({ id: user._id, role: nextRole });
      setFeedback(`Updated ${user.email} to ${nextRole}.`);
    } catch (err) {
      setFeedback(err.message || "Failed to update role.");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
          Staff & Roles
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Promote trusted team members to Admin or revoke admin access
        </p>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
          {feedback}
        </div>
      )}

      <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
        <div className="relative max-w-xs mb-4">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find user by name or email..."
            className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] pl-8 pr-3 py-2 text-xs outline-none focus:bg-white focus:border-[#F04E23]"
          />
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-xs text-neutral-400">
            Loading accounts...
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No users found"
            description="Users appear here after signing in at least once."
          />
        ) : (
          <div className="divide-y divide-neutral-100">
            {users.map((user) => {
              const roleMeta = ROLE_META[user.role] || ROLE_META.customer;
              const isSelf = String(user._id) === String(profile?._id);
              return (
                <div
                  key={user._id}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={user.name} email={user.email} size="md" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-950 truncate">
                        {user.name}
                        {isSelf && (
                          <span className="ml-1.5 text-[10px] font-semibold text-emerald-700">
                            (You)
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-neutral-400 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <StatusBadge
                      label={roleMeta.label}
                      className={roleMeta.className}
                    />
                    <button
                      type="button"
                      disabled={isSelf || updateRoleMutation.isPending}
                      onClick={() => handleToggleRole(user)}
                      className="px-3 py-1.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-semibold text-neutral-800 cursor-pointer"
                    >
                      {user.role === "admin"
                        ? "Revoke Admin"
                        : "Make Admin"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

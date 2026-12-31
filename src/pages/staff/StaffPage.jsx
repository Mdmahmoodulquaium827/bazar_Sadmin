import { useMemo, useState } from "react";
import {
  ShieldCheck,
  Search,
  UserMinus,
  Check,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import Avatar from "../../components/common/Avatar";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import { ROLE_META, ROLE_OPTIONS } from "../../constants/statuses";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { getRoleLabel } from "../../i18n/translations";
import { useDebounce } from "../../hooks/useDebounce";
import {
  useAccessRequestsQuery,
  useApproveAccessMutation,
  useRejectAccessMutation,
  useStaffQuery,
  useUpdateUserRoleMutation,
} from "../../hooks/useAdminQueries";
import { formatShortDate } from "../../utils/formatters";

export default function StaffPage() {
  const {
    profile,
    role: actorRole,
    isSuperAdmin,
    assignableRoles,
    viewableRoles,
  } = useAuth();
  const { lang, t } = useLanguage();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [draftRoles, setDraftRoles] = useState({});
  const [approvalRoles, setApprovalRoles] = useState({});
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const debouncedSearch = useDebounce(search, 300);

  const staffQuery = useStaffQuery({
    page: 1,
    limit: 50,
    role: roleFilter === "all" ? undefined : roleFilter,
    search: debouncedSearch || undefined,
  });

  const requestsQuery = useAccessRequestsQuery(true);
  const approveMutation = useApproveAccessMutation();
  const rejectMutation = useRejectAccessMutation();
  const updateRoleMutation = useUpdateUserRoleMutation();

  const users = staffQuery.data?.data || [];
  const pendingRequests = requestsQuery.data?.data || [];

  const positionOptions = useMemo(
    () => ROLE_OPTIONS.filter((opt) => assignableRoles.includes(opt.value)),
    [assignableRoles]
  );

  const defaultApproveRole =
    positionOptions.find((o) => o.value === "staff")?.value ||
    positionOptions[positionOptions.length - 1]?.value ||
    "employee";

  const filterTabs = useMemo(() => {
    const allowed = [
      "super_admin",
      "sub_admin",
      "manager",
      "staff",
      "employee",
      "customer",
    ].filter((r) => isSuperAdmin || r === actorRole || viewableRoles.includes(r));
    return ["all", ...allowed];
  }, [isSuperAdmin, actorRole, viewableRoles]);

  const handleAssignRole = async (user, nextRole) => {
    if (!nextRole || nextRole === user.role) return;
    setFeedback({ type: "", text: "" });
    try {
      await updateRoleMutation.mutateAsync({ id: user._id, role: nextRole });
      setDraftRoles((prev) => {
        const next = { ...prev };
        delete next[user._id];
        return next;
      });
      setFeedback({
        type: "success",
        text: `${user.email} → ${getRoleLabel(nextRole, lang)}`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to update role.",
      });
    }
  };

  const handleRemovePosition = async (user) => {
    const ok = window.confirm(
      `Remove ${user.name || user.email} from ${getRoleLabel(user.role, lang)}?`
    );
    if (!ok) return;
    await handleAssignRole(user, "customer");
  };

  const handleApproveRequest = async (reqUser) => {
    const chosenRole = approvalRoles[reqUser._id] || defaultApproveRole;
    setFeedback({ type: "", text: "" });
    try {
      await approveMutation.mutateAsync({ id: reqUser._id, role: chosenRole });
      setApprovalRoles((prev) => {
        const next = { ...prev };
        delete next[reqUser._id];
        return next;
      });
      setFeedback({
        type: "success",
        text: `${reqUser.email} → ${getRoleLabel(chosenRole, lang)}`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to approve access request.",
      });
    }
  };

  const handleRejectRequest = async (reqUser) => {
    const ok = window.confirm(
      `Decline access request from ${reqUser.name || reqUser.email}?`
    );
    if (!ok) return;
    setFeedback({ type: "", text: "" });
    try {
      await rejectMutation.mutateAsync(reqUser._id);
      setFeedback({
        type: "success",
        text: `Declined ${reqUser.email}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to decline access request.",
      });
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
          {t("staff.title")}
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">{t("staff.subtitle")}</p>
      </div>

      <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-[11px] text-neutral-500">
          {isSuperAdmin ? t("staff.bannerSuper") : t("staff.bannerSub")}
        </p>
        <StatusBadge
          label={getRoleLabel(actorRole, lang)}
          className={ROLE_META[actorRole]?.className || "bg-neutral-900 text-white"}
        />
      </div>

      {feedback.text && (
        <div
          className={`p-3 rounded-xl border text-xs font-medium ${
            feedback.type === "error"
              ? "bg-rose-50 border-rose-200 text-rose-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {pendingRequests.length > 0 && (
        <section className="bg-white border border-[#FCD2C4] rounded-2xl p-4 sm:p-5 shadow-[0_2px_14px_rgba(240,78,35,0.06)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#FFF3EF] text-[#F04E23] flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-neutral-950">
                  {t("staff.pendingTitle")}
                </h2>
                <p className="text-[11px] text-neutral-500">
                  {t("staff.pendingSub")}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#F04E23] text-white text-[11px] font-bold tabular-nums">
              {pendingRequests.length} {t("staff.waitingBadge")}
            </span>
          </div>

          <div className="divide-y divide-neutral-100">
            {pendingRequests.map((reqUser) => {
              const chosenRole = approvalRoles[reqUser._id] || defaultApproveRole;
              return (
                <div
                  key={reqUser._id}
                  className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={reqUser.name} email={reqUser.email} size="md" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-950 truncate">
                        {reqUser.name}
                      </p>
                      <p className="text-[11px] text-neutral-500 truncate">
                        {reqUser.email}
                      </p>
                      <p className="text-[10px] text-neutral-400">
                        {t("staff.requested")}{" "}
                        {formatShortDate(reqUser.sadminRequestedAt || reqUser.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Assign role to ${reqUser.email}`}
                      value={chosenRole}
                      onChange={(e) =>
                        setApprovalRoles((prev) => ({
                          ...prev,
                          [reqUser._id]: e.target.value,
                        }))
                      }
                      className="rounded-xl border border-neutral-200 bg-[#F6F6F7] px-2.5 py-1.5 text-[11px] font-semibold text-neutral-800 outline-none focus:bg-white focus:border-[#F04E23] cursor-pointer"
                    >
                      {positionOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {getRoleLabel(opt.value, lang)}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={approveMutation.isPending || rejectMutation.isPending}
                      onClick={() => handleApproveRequest(reqUser)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-[11px] font-semibold transition cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t("staff.approveBtn")}
                    </button>

                    <button
                      type="button"
                      disabled={approveMutation.isPending || rejectMutation.isPending}
                      onClick={() => handleRejectRequest(reqUser)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-500 hover:text-white text-rose-600 disabled:opacity-50 text-[11px] font-semibold transition cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      {t("staff.rejectBtn")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("staff.searchPlaceholder")}
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] pl-8 pr-3 py-2 text-xs outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0">
            {filterTabs.map((key) => {
              const active = roleFilter === key;
              const label =
                key === "all" ? t("statuses.all") : getRoleLabel(key, lang);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRoleFilter(key)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition cursor-pointer shrink-0 ${
                    active
                      ? "bg-[#F04E23] text-white shadow-xs"
                      : "bg-white border border-neutral-200/80 text-neutral-600 hover:border-neutral-300 hover:text-neutral-950"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {staffQuery.isError ? (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {staffQuery.error?.message || "Backend error"}
          </div>
        ) : staffQuery.isLoading ? (
          <div className="py-16 text-center text-xs text-neutral-400">
            {t("staff.loading")}
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title={t("staff.emptyTitle")}
            description={t("staff.emptyDesc")}
          />
        ) : (
          <div className="divide-y divide-neutral-100">
            {users.map((user) => {
              const roleMeta = ROLE_META[user.role] || ROLE_META.customer;
              const isSelf = String(user._id) === String(profile?._id);
              const isTargetSuper = user.role === "super_admin";
              const canModify =
                !isSelf && !isTargetSuper && positionOptions.length > 0;
              const selectedDraft =
                draftRoles[user._id] ??
                (user.role !== "customer" && assignableRoles.includes(user.role)
                  ? user.role
                  : defaultApproveRole);
              const hasChanged = selectedDraft !== user.role;

              return (
                <div
                  key={user._id}
                  className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={user.name} email={user.email} size="md" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-950 truncate">
                        {user.name}
                        {isSelf && (
                          <span className="ml-1.5 text-[10px] font-semibold text-emerald-700">
                            {t("common.you")}
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-neutral-400 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      label={getRoleLabel(user.role, lang)}
                      className={roleMeta.className}
                    />

                    {canModify ? (
                      <>
                        <select
                          aria-label={`Select position for ${user.email}`}
                          value={selectedDraft}
                          onChange={(e) =>
                            setDraftRoles((prev) => ({
                              ...prev,
                              [user._id]: e.target.value,
                            }))
                          }
                          className="rounded-xl border border-neutral-200 bg-[#F6F6F7] px-2.5 py-1.5 text-[11px] font-semibold text-neutral-800 outline-none focus:bg-white focus:border-[#F04E23] cursor-pointer"
                        >
                          {positionOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {getRoleLabel(opt.value, lang)}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          disabled={!hasChanged || updateRoleMutation.isPending}
                          onClick={() => handleAssignRole(user, selectedDraft)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#F04E23] hover:bg-[#D94118] disabled:opacity-40 disabled:cursor-not-allowed text-white text-[11px] font-semibold transition cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          {t("common.apply")}
                        </button>

                        {user.role !== "customer" && (
                          <button
                            type="button"
                            disabled={updateRoleMutation.isPending}
                            onClick={() => handleRemovePosition(user)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-500 hover:text-white text-rose-600 disabled:opacity-40 text-[11px] font-semibold transition cursor-pointer"
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                            {t("staff.removePosition")}
                          </button>
                        )}
                      </>
                    ) : (
                      <span className="text-[11px] font-medium text-neutral-400 px-2">
                        {t("common.protected")}
                      </span>
                    )}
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

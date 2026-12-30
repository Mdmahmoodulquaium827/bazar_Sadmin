import { useState } from "react";
import { Search, Users } from "lucide-react";
import Avatar from "../../components/common/Avatar";
import StatusBadge from "../../components/common/StatusBadge";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";
import CustomerDetailModal from "../../components/customers/CustomerDetailModal";
import { ROLE_META } from "../../constants/statuses";
import { useDebounce } from "../../hooks/useDebounce";
import { useCustomersQuery } from "../../hooks/useAdminQueries";
import { formatCurrency, formatDateOnly } from "../../utils/formatters";

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useCustomersQuery({
    page,
    limit: 12,
    search: debouncedSearch || undefined,
  });

  const customers = data?.data || [];
  const pagination = data?.pagination || {
    currentPage: 1,
    totalPages: 1,
    totalCustomers: 0,
    perPage: 12,
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
          Customers
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Registered users synced from Firebase Auth with order history & spend
        </p>
      </div>

      <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, phone..."
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] pl-8 pr-3 py-2 text-xs outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-xs text-neutral-400">
            Loading customers...
          </div>
        ) : customers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No customers found"
            description="Users appear here as soon as they sign in to Bazar."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-neutral-100 text-[11px] font-semibold text-neutral-500">
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Role</th>
                  <th className="py-3 px-3">Orders</th>
                  <th className="py-3 px-3">Total Spend</th>
                  <th className="py-3 px-3">Phone</th>
                  <th className="py-3 px-3 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {customers.map((c) => {
                  const roleMeta = ROLE_META[c.role] || ROLE_META.customer;
                  return (
                    <tr
                      key={c._id}
                      onClick={() => setSelected(c)}
                      className="hover:bg-[#FAFAFB] cursor-pointer"
                    >
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={c.name} email={c.email} size="md" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-neutral-950 truncate">
                              {c.name}
                            </p>
                            <p className="text-[11px] text-neutral-400 truncate">
                              {c.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge
                          label={roleMeta.label}
                          className={roleMeta.className}
                        />
                      </td>
                      <td className="py-3 px-3 text-xs font-semibold text-neutral-800 tabular-nums">
                        {c.orderCount || 0}
                      </td>
                      <td className="py-3 px-3 text-xs font-bold text-neutral-950 tabular-nums">
                        {formatCurrency(c.totalSpent || 0)}
                      </td>
                      <td className="py-3 px-3 text-xs text-neutral-500">
                        {c.phone || "—"}
                      </td>
                      <td className="py-3 px-3 text-right text-xs text-neutral-500 tabular-nums">
                        {formatDateOnly(c.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalCustomers > 0 && (
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalCustomers}
            perPage={pagination.perPage}
            itemLabel="customers"
            onPageChange={setPage}
          />
        )}
      </section>

      <CustomerDetailModal
        customer={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}

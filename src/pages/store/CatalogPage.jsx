import { useState } from "react";
import { Plus, Search, Pencil, Trash2, Star, Package } from "lucide-react";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";
import ProductFormModal from "../../components/products/ProductFormModal";
import { PRODUCT_CATEGORIES } from "../../constants/statuses";
import { useDebounce } from "../../hooks/useDebounce";
import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useProductsQuery,
  useUpdateProductMutation,
} from "../../hooks/useAdminQueries";
import { formatCurrency } from "../../utils/formatters";

export default function CatalogPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const { data, isLoading } = useProductsQuery({
    page,
    limit: 12,
    category: category === "all" ? undefined : category,
    search: debouncedSearch || undefined,
  });

  const createMutation = useCreateProductMutation();
  const updateMutation = useUpdateProductMutation();
  const deleteMutation = useDeleteProductMutation();

  const products = data?.data || [];
  const pagination = data?.pagination || {
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0,
    perPage: 12,
  };

  const handleSave = async (payload) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing._id, data: payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
  };

  const handleDelete = async (product) => {
    const ok = window.confirm(`Delete "${product.title}" from the catalog?`);
    if (!ok) return;
    await deleteMutation.mutateAsync(product._id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
            Catalog
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Create, edit, and manage products synced live to the Bazar storefront
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F04E23] hover:bg-[#D94118] text-white text-xs font-semibold shadow-[0_4px_12px_rgba(240,78,35,0.28)] transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Product
        </button>
      </div>

      <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products, brands..."
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] pl-8 pr-3 py-2 text-xs outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2 text-xs font-medium text-neutral-700 outline-none focus:bg-white focus:border-[#F04E23]"
          >
            <option value="all">All Categories</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-xs text-neutral-400">
            Loading catalog...
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products match your filter"
            description="Try a different search or add a new product."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-neutral-100 text-[11px] font-semibold text-neutral-500">
                  <th className="py-3 px-3">Product</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Price</th>
                  <th className="py-3 px-3">Stock</th>
                  <th className="py-3 px-3">Rating</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-[#FAFAFB]">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3 min-w-[210px]">
                        <img
                          src={product.thumbnail}
                          alt=""
                          className="w-10 h-10 rounded-xl bg-neutral-100 object-contain p-1 shrink-0 border border-neutral-200/70"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-neutral-950 truncate max-w-[240px]">
                            {product.title}
                          </p>
                          <p className="text-[11px] text-neutral-400 truncate">
                            {product.brand || "Bazar"}
                            {product.isFeatured ? " · Featured" : ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-700 text-[11px] font-medium capitalize whitespace-nowrap">
                        {product.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs font-bold text-neutral-950 tabular-nums">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold tabular-nums ${
                          product.stock <= 10
                            ? "bg-amber-50 text-amber-700 border border-amber-200/60"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-neutral-600 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                        {Number(product.rating || 0).toFixed(1)}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(product);
                            setModalOpen(true);
                          }}
                          aria-label={`Edit ${product.title}`}
                          className="p-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={deleteMutation.isPending}
                          onClick={() => handleDelete(product)}
                          aria-label={`Delete ${product.title}`}
                          className="p-2 rounded-lg border border-rose-200/80 bg-rose-50/60 hover:bg-rose-500 hover:text-white text-rose-600 transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalProducts > 0 && (
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalProducts}
            perPage={pagination.perPage}
            itemLabel="products"
            onPageChange={setPage}
          />
        )}
      </section>

      <ProductFormModal
        open={modalOpen}
        product={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSave}
        submitting={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}

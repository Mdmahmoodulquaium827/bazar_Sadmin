import { useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Star,
  Package,
  Eye,
  Globe,
  EyeOff,
} from "lucide-react";
import Pagination from "../../components/common/Pagination";
import EmptyState from "../../components/common/EmptyState";
import ProductFormModal from "../../components/products/ProductFormModal";
import { PRODUCT_CATEGORIES } from "../../constants/statuses";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useDebounce } from "../../hooks/useDebounce";
import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useProductsQuery,
  useUpdateProductMutation,
} from "../../hooks/useAdminQueries";
import { formatCurrency } from "../../utils/formatters";

function getMissingPublishFields(product = {}) {
  const missing = [];
  if (!String(product.title || "").trim()) missing.push("Product Title");
  if (!String(product.slug || "").trim()) missing.push("Slug");
  if (!String(product.category || "").trim()) missing.push("Category");
  if (!String(product.brand || "").trim()) missing.push("Brand");

  const price = Number(product.price);
  if (!Number.isFinite(price) || price <= 0) missing.push("Price (> 0)");

  const stock = Number(product.stock);
  if (!Number.isInteger(stock) || stock <= 0) missing.push("Stock (> 0)");

  const rating = Number(product.rating);
  if (!Number.isFinite(rating) || rating <= 0 || rating > 5) {
    missing.push("Rating (0.1–5)");
  }

  if (!String(product.thumbnail || "").trim()) {
    missing.push("Thumbnail Image URL");
  }
  if (!String(product.description || "").trim()) missing.push("Description");

  return missing;
}

export default function CatalogPage() {
  const { canManageProducts } = useAuth();
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [publishingId, setPublishingId] = useState(null);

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
    setFeedback({ type: "", text: "" });
    if (editing) {
      await updateMutation.mutateAsync({ id: editing._id, data: payload });
      setFeedback({
        type: "success",
        text: `Updated "${payload.title}".`,
      });
    } else {
      await createMutation.mutateAsync({ ...payload, isPublished: false });
      setFeedback({
        type: "success",
        text: `Saved "${payload.title}" as ${t("common.draft")}.`,
      });
    }
  };

  const handleDelete = async (product) => {
    const ok = window.confirm(`Delete "${product.title}"?`);
    if (!ok) return;
    setFeedback({ type: "", text: "" });
    await deleteMutation.mutateAsync(product._id);
    setFeedback({
      type: "success",
      text: `Deleted "${product.title}".`,
    });
  };

  const handleToggleStorefront = async (product) => {
    setFeedback({ type: "", text: "" });
    const isLive = Boolean(product.isPublished);

    if (isLive) {
      setPublishingId(product._id);
      try {
        const res = await updateMutation.mutateAsync({
          id: product._id,
          data: { isPublished: false, isFeatured: false },
        });
        if (res?.data?.isPublished !== false) {
          setFeedback({
            type: "warning",
            text: `Backend ignored "isPublished: false" — restart bazar_backend (npm run dev).`,
          });
        } else {
          setFeedback({
            type: "success",
            text: `"${product.title}" → ${t("common.draft")}`,
          });
        }
      } catch (err) {
        setFeedback({
          type: "error",
          text: err.message || "Failed to hide product.",
        });
      } finally {
        setPublishingId(null);
      }
      return;
    }

    const missing = getMissingPublishFields(product);
    if (missing.length > 0) {
      setFeedback({
        type: "warning",
        text: `Complete all details before publishing "${product.title}". Missing: ${missing.join(", ")}.`,
      });
      setEditing(product);
      setModalOpen(true);
      return;
    }

    setPublishingId(product._id);
    try {
      const res = await updateMutation.mutateAsync({
        id: product._id,
        data: { isPublished: true, isFeatured: true },
      });
      if (res?.data?.isPublished !== true) {
        setFeedback({
          type: "warning",
          text: `Backend ignored "isPublished: true" — restart bazar_backend (npm run dev).`,
        });
      } else {
        setFeedback({
          type: "success",
          text: `"${product.title}" → ${t("common.liveBoth")}`,
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to publish product.",
      });
    } finally {
      setPublishingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950">
            {t("catalog.title")}
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            {canManageProducts
              ? t("catalog.subtitleAdmin")
              : t("catalog.subtitleView")}
          </p>
        </div>

        {canManageProducts ? (
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F04E23] hover:bg-[#D94118] text-white text-xs font-semibold shadow-[0_4px_12px_rgba(240,78,35,0.28)] transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> {t("catalog.addProduct")}
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100 border border-neutral-200 text-neutral-600 text-xs font-semibold">
            <Eye className="w-3.5 h-3.5" /> {t("common.viewOnly")}
          </span>
        )}
      </div>

      {feedback.text && (
        <div
          className={`p-3 rounded-xl border text-xs font-medium ${
            feedback.type === "error"
              ? "bg-rose-50 border-rose-200 text-rose-700"
              : feedback.type === "warning"
                ? "bg-amber-50 border-amber-200 text-amber-800"
                : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <section className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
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
              placeholder={t("catalog.searchPlaceholder")}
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
            <option value="all">{t("common.allCategories")}</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-xs text-neutral-400">
            {t("catalog.loadingCatalog")}
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            icon={Package}
            title={t("catalog.emptyTitle")}
            description={t("catalog.emptyDesc")}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead>
                <tr className="border-b border-neutral-100 text-[11px] font-semibold text-neutral-500">
                  <th className="py-3 px-3">{t("catalog.productCol")}</th>
                  <th className="py-3 px-3">{t("common.category")}</th>
                  <th className="py-3 px-3">{t("common.price")}</th>
                  <th className="py-3 px-3">{t("common.stock")}</th>
                  <th className="py-3 px-3">{t("common.rating")}</th>
                  {canManageProducts && (
                    <th className="py-3 px-3 text-right">{t("common.actions")}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {products.map((product) => {
                  const isLive = Boolean(product.isPublished);
                  const isLiveOnBoth = Boolean(
                    product.isPublished && product.isFeatured
                  );
                  const isBusy = publishingId === product._id;

                  return (
                    <tr key={product._id} className="hover:bg-[#FAFAFB]">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <img
                            src={product.thumbnail}
                            alt=""
                            className="w-10 h-10 rounded-xl bg-neutral-100 object-contain p-1 shrink-0 border border-neutral-200/70"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-neutral-950 truncate max-w-[240px]">
                              {product.title}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                              <span className="text-[11px] text-neutral-400 truncate">
                                {product.brand || t("common.noBrand")}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold leading-none ${
                                  isLiveOnBoth
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                                    : isLive
                                      ? "bg-amber-50 text-amber-700 border border-amber-200/70"
                                      : "bg-neutral-100 text-neutral-500 border border-neutral-200/70"
                                }`}
                              >
                                {isLiveOnBoth
                                  ? t("common.liveBoth")
                                  : isLive
                                    ? t("common.liveProducts")
                                    : t("common.draft")}
                              </span>
                            </div>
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
                      {canManageProducts && (
                        <td className="py-3 px-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleToggleStorefront(product)}
                              title={
                                isLive
                                  ? t("catalog.hideTooltip")
                                  : t("catalog.publishTooltip")
                              }
                              aria-label={
                                isLive
                                  ? t("catalog.hideTooltip")
                                  : t("catalog.publishTooltip")
                              }
                              className={`p-2 rounded-lg border transition cursor-pointer disabled:opacity-50 ${
                                isLive
                                  ? "border-emerald-200/80 bg-emerald-50 text-emerald-700 hover:bg-emerald-700 hover:text-white"
                                  : "border-[#FCD2C4] bg-[#FFF3EF] text-[#D94118] hover:bg-[#F04E23] hover:text-white"
                              }`}
                            >
                              {isLive ? (
                                <Globe className="w-3.5 h-3.5" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditing(product);
                                setModalOpen(true);
                              }}
                              title={t("catalog.editTooltip")}
                              aria-label={t("catalog.editTooltip")}
                              className="p-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              disabled={deleteMutation.isPending}
                              onClick={() => handleDelete(product)}
                              title={t("catalog.deleteTooltip")}
                              aria-label={t("catalog.deleteTooltip")}
                              className="p-2 rounded-lg border border-rose-200/80 bg-rose-50/60 hover:bg-rose-500 hover:text-white text-rose-600 transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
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
            itemLabel={t("common.products")}
            onPageChange={setPage}
          />
        )}
      </section>

      {canManageProducts && (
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
      )}
    </div>
  );
}

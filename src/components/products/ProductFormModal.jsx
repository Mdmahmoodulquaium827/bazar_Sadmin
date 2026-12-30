import { useEffect, useState } from "react";
import Modal from "../common/Modal";
import ImageUrlInput from "../uploads/ImageUrlInput";
import { PRODUCT_CATEGORIES } from "../../constants/statuses";

const EMPTY_FORM = {
  title: "",
  slug: "",
  category: "beauty",
  brand: "",
  price: "",
  stock: 10,
  rating: 4.5,
  thumbnail: "",
  description: "",
  isFeatured: false,
};

function slugify(str = "") {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function ProductFormModal({
  open,
  product,
  onClose,
  onSubmit,
  submitting,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  useEffect(() => {
    if (product) {
      setForm({
        title: product.title || "",
        slug: product.slug || "",
        category: product.category || "beauty",
        brand: product.brand || "",
        price: product.price ?? "",
        stock: product.stock ?? 0,
        rating: product.rating ?? 0,
        thumbnail: product.thumbnail || "",
        description: product.description || "",
        isFeatured: Boolean(product.isFeatured),
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError("");
  }, [product, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || slugify(form.title),
        category: form.category.trim().toLowerCase(),
        brand: form.brand.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        rating: Number(form.rating),
        thumbnail: form.thumbnail.trim(),
        images: product?.images?.length ? product.images : [form.thumbnail.trim()],
        description: form.description.trim(),
        isFeatured: Boolean(form.isFeatured),
      };
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err.message || "Failed to save product.");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? "Edit Product" : "Add New Product"}
      subtitle={
        product ? "Update product details in MongoDB" : "Publish a product to the Bazar storefront"
      }
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
            Product Title
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              setForm((prev) => ({
                ...prev,
                title,
                slug: product ? prev.slug : slugify(title),
              }));
            }}
            placeholder="e.g. Organic Cotton Hoodie"
            className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Slug
            </label>
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            >
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Price ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Stock
            </label>
            <input
              type="number"
              min="0"
              required
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Rating
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Brand
            </label>
            <input
              type="text"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>
        </div>

        <ImageUrlInput
          label="Thumbnail Image URL"
          required
          value={form.thumbnail}
          onChange={(val) => setForm({ ...form, thumbnail: val })}
        />

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
            Description
          </label>
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe key features and materials..."
            className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3.5 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23] resize-none"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            className="w-4 h-4 rounded accent-[#F04E23]"
          />
          Feature on storefront homepage
        </label>

        <div className="flex justify-end gap-2 pt-3 border-t border-neutral-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-[#F04E23] hover:bg-[#D94118] disabled:opacity-60 text-white text-xs font-semibold shadow-xs cursor-pointer"
          >
            {submitting
              ? "Saving..."
              : product
                ? "Save Changes"
                : "Publish Product"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

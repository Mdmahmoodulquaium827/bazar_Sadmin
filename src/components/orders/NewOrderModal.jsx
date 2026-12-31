import { useState } from "react";
import Modal from "../common/Modal";
import { useProductsQuery } from "../../hooks/useAdminQueries";
import { useLanguage } from "../../context/LanguageContext";
import { formatCurrency } from "../../utils/formatters";

export default function NewOrderModal({ open, onClose, onSubmit, submitting }) {
  const { t } = useLanguage();
  const { data: productsRes } = useProductsQuery({ limit: 100 });
  const products = productsRes?.data || [];

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    customerEmail: "",
    address: "",
    city: "Dhaka",
    paymentMethod: "cod",
    productId: "",
    quantity: 1,
    size: "Small",
  });
  const [error, setError] = useState("");

  const selectedProduct = products.find((p) => p._id === form.productId);
  const estimatedTotal = selectedProduct
    ? Number(selectedProduct.price) * Number(form.quantity || 1)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.productId) {
      setError(t("orders.create.selectError"));
      return;
    }

    try {
      await onSubmit({
        ...(form.customerEmail.trim()
          ? { customerEmail: form.customerEmail.trim() }
          : {}),
        items: [
          {
            productId: form.productId,
            quantity: Number(form.quantity || 1),
            size: form.size,
          },
        ],
        shipping: {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
        },
        paymentMethod: form.paymentMethod,
        status: "confirmed",
      });
      setForm({
        fullName: "",
        phone: "",
        customerEmail: "",
        address: "",
        city: "Dhaka",
        paymentMethod: "cod",
        productId: "",
        quantity: 1,
        size: "Small",
      });
      onClose();
    } catch (err) {
      setError(err.message || "Failed to create order.");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("orders.create.title")}
      subtitle={t("orders.create.subtitle")}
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
            {t("orders.create.selectProduct")}
          </label>
          <select
            required
            value={form.productId}
            onChange={(e) => setForm({ ...form, productId: e.target.value })}
            className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
          >
            <option value="">{t("orders.create.chooseProduct")}</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} — {formatCurrency(p.price)} ({p.stock} {t("orders.create.inStock")})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              {t("common.qty")}
            </label>
            <input
              type="number"
              min={1}
              max={selectedProduct?.stock || 99}
              required
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              {t("common.size")}
            </label>
            <select
              value={form.size}
              onChange={(e) => setForm({ ...form, size: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            >
              {["Small", "Medium", "Large", "Extra Large"].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              {t("common.payment")}
            </label>
            <select
              value={form.paymentMethod}
              onChange={(e) =>
                setForm({ ...form, paymentMethod: e.target.value })
              }
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            >
              <option value="cod">COD</option>
              <option value="card">Card</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              {t("orders.create.customerName")}
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              {t("common.phone")}
            </label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="017XXXXXXXX"
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              {t("orders.create.emailOptional")}
            </label>
            <input
              type="email"
              value={form.customerEmail}
              onChange={(e) =>
                setForm({ ...form, customerEmail: e.target.value })
              }
              placeholder="customer@email.com"
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              {t("common.city")}
            </label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
            {t("orders.create.deliveryAddress")}
          </label>
          <input
            type="text"
            required
            minLength={3}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-neutral-200 bg-[#F6F6F7] px-3 py-2.5 text-sm outline-none focus:bg-white focus:border-[#F04E23]"
          />
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-neutral-100">
          <div>
            <p className="text-[11px] text-neutral-400">
              {t("orders.create.estimatedTotal")}
            </p>
            <p className="text-lg font-bold text-neutral-950 tabular-nums">
              {formatCurrency(estimatedTotal)}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
            >
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-[#F04E23] hover:bg-[#D94118] disabled:opacity-60 text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              {submitting ? t("orders.create.creating") : t("orders.create.createBtn")}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

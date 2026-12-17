import { useEffect, useState } from "react";
import { Landmark, Plus, Trash2 } from "lucide-react";
import api from "../api/axios";

export default function AdminBankManager({ onNotify }) {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    bank_name: "",
    bank_code: "",
    loan_type: "Personal Loan",
    interest_rate_min: 9.5,
    interest_rate_max: 13.5,
    min_amount: 50000,
    max_amount: 2500000,
    min_tenure_months: 12,
    max_tenure_months: 60,
    processing_fee_pct: 0.5,
    approval_rate_pct: 92,
  });

  const loadProducts = async () => {
    try {
      const res = await api.get("/banks/products");
      setProducts(res.data.products || []);
    } catch (err) {
      console.error("Failed to load bank products:", err);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/banks/products", {
        ...form,
        bank_code: form.bank_code.toUpperCase(),
        interest_rate_min: Number(form.interest_rate_min),
        interest_rate_max: Number(form.interest_rate_max),
        min_amount: Number(form.min_amount),
        max_amount: Number(form.max_amount),
        min_tenure_months: Number(form.min_tenure_months),
        max_tenure_months: Number(form.max_tenure_months),
        processing_fee_pct: Number(form.processing_fee_pct),
        approval_rate_pct: Number(form.approval_rate_pct),
        features: ["Instant Digital Sanction", "Flexible Tenure"],
      });
      onNotify?.(`${form.bank_name} product added!`);
      setShowForm(false);
      setForm({ ...form, bank_name: "", bank_code: "" });
      loadProducts();
    } catch (err) {
      onNotify?.(err.response?.data?.message || "Failed to add product.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/banks/products/${id}`);
      onNotify?.("Bank product deleted.");
      loadProducts();
    } catch (err) {
      onNotify?.(err.response?.data?.message || "Failed to delete product.");
    }
  };

  return (
    <section className="glass-card rounded-lg p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Landmark className="w-5 h-5 text-[#4f46e5] dark:text-indigo-400" />
          <div>
            <h2 className="text-base font-semibold text-[#0d1c2e] dark:text-white">
              Bank Loan Products ({products.length})
            </h2>
            <p className="text-xs text-[#464555] dark:text-slate-400">
              Add or remove bank offerings shown in the Marketplace.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#4f46e5] hover:bg-[#3525cd] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? "Close Form" : "Add Bank Offer"}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="p-4 rounded-lg bg-[#eff4ff] dark:bg-[#090d16] border border-[#c7c4d8] dark:border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <input
            type="text"
            required
            placeholder="Bank Name (e.g. Kotak Mahindra)"
            value={form.bank_name}
            onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
            className="px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-white dark:bg-[#111827] text-sm"
          />
          <input
            type="text"
            required
            placeholder="Bank Code (e.g. KOTAK)"
            value={form.bank_code}
            onChange={(e) => setForm({ ...form, bank_code: e.target.value })}
            className="px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-white dark:bg-[#111827] text-sm uppercase"
          />
          <select
            value={form.loan_type}
            onChange={(e) => setForm({ ...form, loan_type: e.target.value })}
            className="px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-white dark:bg-[#111827] text-sm"
          >
            <option>Personal Loan</option>
            <option>Home Loan</option>
            <option>Auto Loan</option>
            <option>Education Loan</option>
            <option>Business Loan</option>
            <option>Gold Loan</option>
          </select>
          <input
            type="number"
            step="0.05"
            placeholder="Min Rate %"
            value={form.interest_rate_min}
            onChange={(e) => setForm({ ...form, interest_rate_min: e.target.value })}
            className="px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-white dark:bg-[#111827] text-sm tabular-nums"
          />
          <input
            type="number"
            step="0.05"
            placeholder="Max Rate %"
            value={form.interest_rate_max}
            onChange={(e) => setForm({ ...form, interest_rate_max: e.target.value })}
            className="px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-white dark:bg-[#111827] text-sm tabular-nums"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded bg-[#059669] hover:bg-[#006c4a] text-white text-xs font-semibold cursor-pointer"
          >
            Save Bank Product
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {products.map((p) => (
          <div
            key={p.id}
            className="p-3.5 rounded-lg border border-[#c7c4d8]/70 dark:border-white/10 bg-[#eff4ff]/50 dark:bg-[#090d16]/70 flex items-center justify-between gap-2"
          >
            <div>
              <p className="text-sm font-semibold">
                {p.bank_name} ({p.bank_code})
              </p>
              <p className="text-xs text-[#464555] dark:text-slate-400 tabular-nums">
                {p.loan_type} · {p.interest_rate_min}%–{p.interest_rate_max}%
              </p>
            </div>
            <button
              onClick={() => handleDelete(p.id)}
              className="p-1.5 rounded text-rose-500 hover:bg-rose-500/10 cursor-pointer"
              title="Delete Product"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { UserCheck, Save, ShieldCheck } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    monthly_income: user?.monthly_income || 85000,
    employment_type: user?.employment_type || "Salaried",
    pan_number: user?.pan_number || "",
  });
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/auth/me").then((res) => {
      const u = res.data.user;
      if (u) {
        updateUser(u);
        setForm({
          first_name: u.first_name || "",
          last_name: u.last_name || "",
          monthly_income: u.monthly_income || 85000,
          employment_type: u.employment_type || "Salaried",
          pan_number: u.pan_number || "",
        });
      }
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg("");
    setSaving(true);
    try {
      const res = await api.put("/auth/profile", {
        ...form,
        monthly_income: Number(form.monthly_income),
      });
      updateUser(res.data.user);
      setMsg("Profile updated successfully!");
    } catch (err) {
      setMsg(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <UserCheck className="w-6 h-6 text-[#4f46e5] dark:text-indigo-400" />
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.015em] text-[#0d1c2e] dark:text-white">
              Profile &amp; KYC Details
            </h1>
            <p className="text-sm text-[#464555] dark:text-slate-400">
              Keep your income and PAN details accurate for higher loan approval odds.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#82f5c1]/40 dark:bg-emerald-500/15 text-[#00714e] dark:text-emerald-300 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{user?.is_verified ? "Phone Verified" : "Unverified"}</span>
        </span>
      </div>

      {msg && (
        <div className="p-3.5 rounded-lg bg-[#82f5c1]/35 dark:bg-emerald-500/10 border border-[#059669]/30 text-[#00714e] dark:text-emerald-300 text-sm">
          {msg}
        </div>
      )}

      <form onSubmit={handleSave} className="glass-card rounded-lg p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1">
              First Name
            </label>
            <input
              type="text"
              required
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1">
              Last Name
            </label>
            <input
              type="text"
              required
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1">
              PAN Number
            </label>
            <input
              type="text"
              value={form.pan_number}
              onChange={(e) => setForm({ ...form, pan_number: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1">
              Monthly Income (₹)
            </label>
            <input
              type="number"
              value={form.monthly_income}
              onChange={(e) => setForm({ ...form, monthly_income: e.target.value })}
              className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1">
            Employment Type
          </label>
          <select
            value={form.employment_type}
            onChange={(e) => setForm({ ...form, employment_type: e.target.value })}
            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm"
          >
            <option value="Salaried">Salaried</option>
            <option value="Self-Employed">Self-Employed</option>
            <option value="Business Owner">Business Owner</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving..." : "Save Profile"}</span>
        </button>
      </form>
    </div>
  );
}

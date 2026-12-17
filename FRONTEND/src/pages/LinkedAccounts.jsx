import { useEffect, useState } from "react";
import { Landmark, Link2, Trash2, Star, CheckCircle2, ExternalLink } from "lucide-react";
import api from "../api/axios";

export default function LinkedAccounts() {
    const [accounts, setAccounts] = useState([]);
    const [totalBalance, setTotalBalance] = useState(0);
    const [form, setForm] = useState({
        bank_name: "",
        bank_code: "HDFC",
        account_number: "",
        ifsc: "",
        account_type: "Savings",
        balance: 50000,
    });
    const [setuLink, setSetuLink] = useState(null);
    const [msg, setMsg] = useState("");

    const fetchAccounts = async () => {
        try {
            const res = await api.get("/accounts/linked-accounts");
            setAccounts(res.data.accounts || []);
            setTotalBalance(res.data.total_liquid_balance || 0);
        } catch (err) {
            console.error("Failed to fetch accounts:", err);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    const handleLinkManual = async (e) => {
        e.preventDefault();
        setMsg("");
        try {
            const res = await api.post("/accounts/link", form);
            setMsg(res.data.message);
            setForm({
                bank_name: "",
                bank_code: "HDFC",
                account_number: "",
                ifsc: "",
                account_type: "Savings",
                balance: 50000,
            });
            fetchAccounts();
        } catch (err) {
            setMsg(err.response?.data?.message || "Failed to link account.");
        }
    };

    const handleSetuLink = async () => {
        setMsg("");
        try {
            const res = await api.post("/setu/generate-link");
            setSetuLink(res.data);
            setMsg("Setu AA Consent Link generated!");
            fetchAccounts();
        } catch (err) {
            setMsg(err.response?.data?.message || "Failed to generate Setu link.");
        }
    };

    const handleSetPrimary = async (id) => {
        await api.patch(`/accounts/${id}/primary`);
        fetchAccounts();
    };

    const handleDelete = async (id) => {
        await api.delete(`/accounts/${id}`);
        fetchAccounts();
    };

    const formatINR = (num) => `₹${Number(num || 0).toLocaleString("en-IN")}`;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-[-0.015em] text-[#0d1c2e] dark:text-white">
                        Linked Bank Accounts
                    </h1>
                    <p className="text-sm text-[#464555] dark:text-slate-400 mt-0.5">
                        Total Liquid Balance:{" "}
                        <strong className="text-[#059669] dark:text-emerald-400 tabular-nums">
                            {formatINR(totalBalance)}
                        </strong>
                    </p>
                </div>

                <button
                    onClick={handleSetuLink}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#059669] hover:bg-[#006c4a] dark:bg-emerald-500 text-white dark:text-slate-950 text-sm font-semibold glow-emerald cursor-pointer"
                >
                    <Link2 className="w-4 h-4" />
                    <span>Verify via Setu AA</span>
                </button>
            </div>

            {msg && (
                <div className="p-3.5 rounded-lg bg-[#82f5c1]/35 dark:bg-emerald-500/10 border border-[#059669]/30 text-[#00714e] dark:text-emerald-300 text-sm flex flex-wrap justify-between gap-2">
                    <span>{msg}</span>
                    {setuLink?.approval_url && (
                        <a
                            href={setuLink.approval_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold underline"
                        >
                            <span>Open Setu Consent ({setuLink.consentId})</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                    )}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Accounts List */}
                <div className="lg:col-span-7 space-y-3">
                    {accounts.length > 0 ? (
                        accounts.map((acc) => (
                            <div
                                key={acc.id}
                                className="glass-card rounded-lg p-4 flex flex-wrap items-center justify-between gap-4"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-[#eff4ff] dark:bg-[#090d16] border border-[#c7c4d8] dark:border-white/10 flex items-center justify-center text-[#4f46e5] dark:text-indigo-400">
                                        <Landmark className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-semibold">{acc.bank_name}</span>
                                            {acc.is_primary && (
                                                <span className="px-2 py-0.5 rounded bg-[#e2dfff] dark:bg-indigo-500/15 text-[#3323cc] dark:text-indigo-300 text-[11px] font-medium">
                                                    Primary
                                                </span>
                                            )}
                                            {acc.is_verified && (
                                                <span className="inline-flex items-center gap-1 text-[11px] text-[#059669] dark:text-emerald-400 font-medium">
                                                    <CheckCircle2 className="w-3 h-3" /> Setu Verified
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-[#464555] dark:text-slate-400 tabular-nums">
                                            {acc.account_number} · IFSC: {acc.ifsc} · {acc.account_type}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <span className="text-base font-semibold tabular-nums">
                                        {formatINR(acc.balance)}
                                    </span>
                                    {!acc.is_primary && (
                                        <button
                                            onClick={() => handleSetPrimary(acc.id)}
                                            className="p-1.5 rounded border border-[#c7c4d8] dark:border-white/10 hover:border-[#4f46e5] cursor-pointer"
                                            title="Set Primary"
                                        >
                                            <Star className="w-4 h-4 text-amber-500" />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(acc.id)}
                                        className="p-1.5 rounded border border-[#c7c4d8] dark:border-white/10 hover:border-rose-500 text-rose-500 cursor-pointer"
                                        title="Unlink Account"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="glass-card rounded-lg p-6 text-sm text-[#464555] dark:text-slate-400">
                            No linked bank accounts found. Add one on the right or verify via Setu AA.
                        </div>
                    )}
                </div>

                {/* Manual Link Form */}
                <form onSubmit={handleLinkManual} className="lg:col-span-5 glass-card rounded-lg p-5 space-y-3.5">
                    <h2 className="text-base font-semibold">Link Bank Account Manually</h2>
                    <div>
                        <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1">
                            Bank Name
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="HDFC Bank"
                            value={form.bank_name}
                            onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
                            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1">
                                Account Number
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="1234567890"
                                value={form.account_number}
                                onChange={(e) => setForm({ ...form, account_number: e.target.value })}
                                className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm tabular-nums"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1">
                                IFSC Code
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="HDFC0001234"
                                value={form.ifsc}
                                onChange={(e) => setForm({ ...form, ifsc: e.target.value.toUpperCase() })}
                                className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm uppercase"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1">
                            Initial Balance (₹)
                        </label>
                        <input
                            type="number"
                            value={form.balance}
                            onChange={(e) => setForm({ ...form, balance: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm tabular-nums"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-2 rounded bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold cursor-pointer"
                    >
                        Link Account
                    </button>
                </form>
            </div>
        </div>
    );
}
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, CheckCircle2, ArrowRight, Landmark, SlidersHorizontal } from "lucide-react";
import api from "../api/axios";

export default function Banks() {
    const navigate = useNavigate();

    const [loanType, setLoanType] = useState("ALL");
    const [loanAmount, setLoanAmount] = useState(500000);
    const [tenureMonths, setTenureMonths] = useState(36);
    const [products, setProducts] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);

    const loanTypes = [
        "ALL",
        "Home Loan",
        "Personal Loan",
        "Auto Loan",
        "Education Loan",
        "Business Loan",
        "Gold Loan",
    ];

    useEffect(() => {
        const fetchBanks = async () => {
            setLoading(true);
            try {
                const params = loanType !== "ALL" ? { loan_type: loanType } : {};
                const [prodRes, recRes] = await Promise.all([
                    api.get("/banks/products", { params }),
                    api.get("/banks/recommendations", {
                        params: {
                            loan_type: loanType === "ALL" ? "Personal Loan" : loanType,
                            loan_amount: loanAmount,
                            tenure_months: tenureMonths,
                        },
                    }),
                ]);
                setProducts(prodRes.data.products || []);
                setRecommendations(recRes.data.recommendations || []);
            } catch (err) {
                console.error("Failed to fetch banks:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchBanks();
    }, [loanType, loanAmount, tenureMonths]);

    const formatINR = (num) => `₹${Number(num || 0).toLocaleString("en-IN")}`;

    const handleApply = (bank) => {
        navigate("/apply", {
            state: {
                selectedBank: bank,
                loanAmount,
                tenureMonths,
            },
        });
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-[-0.015em] text-[#0d1c2e] dark:text-white">
                        Bank Marketplace
                    </h1>
                    <p className="text-sm text-[#464555] dark:text-slate-400 mt-0.5">
                        Compare live interest rates across Indian banks and apply in one click.
                    </p>
                </div>

                <button
                    onClick={() => navigate("/apply")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-medium transition-colors glow-indigo cursor-pointer"
                >
                    <span>Custom Loan Application</span>
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>

            {/* Filter & Calculator Bar */}
            <div className="glass-card rounded-lg p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1.5">
                        Loan Category
                    </label>
                    <div className="relative">
                        <select
                            value={loanType}
                            onChange={(e) => setLoanType(e.target.value)}
                            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm text-[#0d1c2e] dark:text-white focus:outline-none focus:border-[#4f46e5]"
                        >
                            {loanTypes.map((type) => (
                                <option key={type} value={type}>
                                    {type === "ALL" ? "All Loan Products" : type}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1.5">
                        Desired Amount (₹)
                    </label>
                    <input
                        type="number"
                        min="25000"
                        step="25000"
                        value={loanAmount}
                        onChange={(e) => setLoanAmount(Number(e.target.value) || 100000)}
                        className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm tabular-nums text-[#0d1c2e] dark:text-white focus:outline-none focus:border-[#4f46e5]"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1.5">
                        Tenure (Months)
                    </label>
                    <input
                        type="number"
                        min="6"
                        max="360"
                        step="6"
                        value={tenureMonths}
                        onChange={(e) => setTenureMonths(Number(e.target.value) || 12)}
                        className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm tabular-nums text-[#0d1c2e] dark:text-white focus:outline-none focus:border-[#4f46e5]"
                    />
                </div>
            </div>

            {/* Smart Recommendations */}
            {recommendations.length > 0 && (
                <section className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#059669] dark:text-emerald-400" />
                        <h2 className="text-base font-semibold text-[#0d1c2e] dark:text-white">
                            Smart Recommendations for Your Profile
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {recommendations.map((rec) => (
                            <div
                                key={`rec-${rec.id}`}
                                className="glass-card rounded-lg p-4 flex flex-col justify-between border-[#4f46e5]/40 dark:border-indigo-500/30"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <span className="text-xs font-semibold text-[#4f46e5] dark:text-indigo-400">
                                                {rec.bank_code}
                                            </span>
                                            <h3 className="text-base font-semibold text-[#0d1c2e] dark:text-white">
                                                {rec.bank_name}
                                            </h3>
                                            <p className="text-xs text-[#464555] dark:text-slate-400">{rec.loan_type}</p>
                                        </div>
                                        <span className="px-2 py-0.5 rounded bg-[#82f5c1]/40 dark:bg-emerald-500/15 text-[#00714e] dark:text-emerald-300 text-xs font-semibold tabular-nums">
                                            {rec.match_score}% Match
                                        </span>
                                    </div>

                                    {rec.badges?.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 mt-3">
                                            {rec.badges.map((b, idx) => (
                                                <span
                                                    key={idx}
                                                    className="px-2 py-0.5 rounded bg-[#e2dfff] dark:bg-indigo-500/15 text-[#3323cc] dark:text-indigo-300 text-[11px] font-medium"
                                                >
                                                    {b.label}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-2 mt-4 p-3 rounded bg-[#eff4ff] dark:bg-[#090d16]/70 border border-[#c7c4d8]/60 dark:border-white/10">
                                        <div>
                                            <p className="text-[11px] text-[#464555] dark:text-slate-400">Est. EMI</p>
                                            <p className="text-base font-semibold tabular-nums text-[#0d1c2e] dark:text-white">
                                                {formatINR(rec.estimated_emi)}/mo
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[11px] text-[#464555] dark:text-slate-400">Interest Rate</p>
                                            <p className="text-base font-semibold tabular-nums text-[#059669] dark:text-emerald-400">
                                                {rec.interest_rate_min}% p.a.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleApply(rec)}
                                    className="mt-4 w-full py-2 rounded bg-[#4f46e5] hover:bg-[#3525cd] text-white text-xs font-semibold transition-colors cursor-pointer"
                                >
                                    Apply with {rec.bank_code}
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Full Bank Catalog */}
            <section className="space-y-3">
                <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-[#4f46e5] dark:text-indigo-400" />
                    <h2 className="text-base font-semibold text-[#0d1c2e] dark:text-white">
                        All Available Bank Products ({products.length})
                    </h2>
                </div>

                {loading ? (
                    <p className="text-sm text-[#464555] dark:text-slate-400">Loading bank products...</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {products.map((p) => (
                            <div key={p.id} className="glass-card rounded-lg p-4 flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-lg bg-[#eff4ff] dark:bg-[#090d16] border border-[#c7c4d8] dark:border-white/10 flex items-center justify-center text-[#4f46e5] dark:text-indigo-400">
                                                <Landmark className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-semibold text-[#0d1c2e] dark:text-white">
                                                    {p.bank_name}
                                                </h3>
                                                <p className="text-xs text-[#464555] dark:text-slate-400">{p.loan_type}</p>
                                            </div>
                                        </div>
                                        <span className="text-xs font-semibold text-[#059669] dark:text-emerald-400 tabular-nums">
                                            {p.approval_rate_pct}% Approval
                                        </span>
                                    </div>

                                    <div className="mt-4 space-y-1.5 text-xs text-[#464555] dark:text-slate-400">
                                        <div className="flex justify-between">
                                            <span>Interest Rate</span>
                                            <span className="font-semibold text-[#0d1c2e] dark:text-white tabular-nums">
                                                {p.interest_rate_min}% – {p.interest_rate_max}%
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Max Loan</span>
                                            <span className="font-semibold text-[#0d1c2e] dark:text-white tabular-nums">
                                                {formatINR(p.max_amount)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Processing Fee</span>
                                            <span className="font-semibold text-[#0d1c2e] dark:text-white tabular-nums">
                                                {p.processing_fee_pct}%
                                            </span>
                                        </div>
                                    </div>

                                    {p.features?.length > 0 && (
                                        <ul className="mt-3 pt-3 border-t border-[#c7c4d8]/60 dark:border-white/10 space-y-1">
                                            {p.features.slice(0, 2).map((feat, i) => (
                                                <li
                                                    key={i}
                                                    className="flex items-center gap-1.5 text-[11px] text-[#464555] dark:text-slate-400"
                                                >
                                                    <CheckCircle2 className="w-3 h-3 text-[#059669] dark:text-emerald-400 shrink-0" />
                                                    <span>{feat}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <button
                                    onClick={() => handleApply(p)}
                                    className="mt-4 w-full py-2 rounded border border-[#c7c4d8] dark:border-white/15 hover:border-[#4f46e5] bg-[#eff4ff] dark:bg-white/5 hover:bg-[#4f46e5] hover:text-white text-xs font-semibold text-[#0d1c2e] dark:text-white transition-colors cursor-pointer"
                                >
                                    Apply Now
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FilePlus2,
    Link2,
    Wallet,
    Receipt,
    CalendarDays,
    TrendingUp,
    Landmark,
    CheckCircle2,
    Zap,
    CreditCard,
    ExternalLink,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();

    const [ongoing, setOngoing] = useState({ summary: {}, ongoing_loans: [] });
    const [accountsData, setAccountsData] = useState({ total_liquid_balance: 0, accounts: [] });
    const [setuLink, setSetuLink] = useState(null);
    const [extraPayment, setExtraPayment] = useState(5000);
    const [accelerator, setAccelerator] = useState(null);
    const [statusMsg, setStatusMsg] = useState("");
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = async () => {
        try {
            const [meRes, accRes, loanRes] = await Promise.allSettled([
                api.get("/auth/me"),
                api.get("/accounts/linked-accounts"),
                api.get("/loans/ongoing"),
            ]);

            if (meRes.status === "fulfilled" && meRes.value.data?.user) {
                updateUser(meRes.value.data.user);
            }
            if (accRes.status === "fulfilled") {
                setAccountsData(accRes.value.data);
            }
            if (loanRes.status === "fulfilled") {
                setOngoing(loanRes.value.data);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    useEffect(() => {
        const runSimulator = async () => {
            try {
                const res = await api.post("/loans/payoff-accelerator", {
                    loan_amount: ongoing.summary?.total_active_debt || 500000,
                    interest_rate: 10.5,
                    tenure_months: 36,
                    extra_monthly_payment: extraPayment,
                });
                setAccelerator(res.data);
            } catch {
                // Ignore if not ready
            }
        };
        runSimulator();
    }, [extraPayment, ongoing.summary?.total_active_debt]);

    const handleSetuLink = async () => {
        setStatusMsg("");
        try {
            const res = await api.post("/setu/generate-link");
            setSetuLink(res.data);
            setStatusMsg("Setu AA Consent Link generated! Approve it to sync your bank balance.");
            fetchDashboardData();
        } catch (err) {
            setStatusMsg(err.response?.data?.message || "Failed to generate Setu link.");
        }
    };

    const handlePayEmi = async (applicationId) => {
        if (!applicationId) {
            navigate("/applications");
            return;
        }
        setStatusMsg("");
        try {
            const res = await api.post("/loans/pay-emi", { applicationId });
            setStatusMsg(res.data.message);
            fetchDashboardData();
        } catch (err) {
            setStatusMsg(err.response?.data?.message || "EMI payment failed.");
        }
    };

    const creditScore = user?.credit_score || 765;
    const arcTotal = 267;
    const scoreRatio = Math.min(1, Math.max(0, creditScore / 900));
    const dashOffset = Math.round(arcTotal * (1 - scoreRatio));
    const formatINR = (num) => `₹${Number(num || 0).toLocaleString("en-IN")}`;

    const cashflowMonths = [
        { month: "Oct", inflow: 72, outflow: 28 },
        { month: "Nov", inflow: 80, outflow: 28 },
        { month: "Dec", inflow: 68, outflow: 28 },
        { month: "Jan", inflow: 88, outflow: 28 },
        { month: "Feb", inflow: 92, outflow: 28 },
        { month: "Mar", inflow: 96, outflow: 28, active: true },
    ];

    const firstLoan = ongoing.ongoing_loans?.[0];

    return (
        <div className="space-y-6">
            {/* Top Desktop Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-[-0.015em] text-[#0d1c2e] dark:text-white">
                        Treasury Overview
                    </h1>
                    <p className="text-sm text-[#464555] dark:text-slate-400 mt-0.5">
                        Institutional liquidity, credit health &amp; active debt facilities · Welcome,{" "}
                        {user?.first_name || "User"}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        onClick={() => navigate("/apply")}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-medium transition-colors glow-indigo cursor-pointer"
                    >
                        <FilePlus2 className="w-4 h-4" />
                        <span>Apply for Loan</span>
                    </button>

                    <button
                        onClick={handleSetuLink}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-white dark:bg-[#111827] hover:bg-[#eff4ff] dark:hover:bg-white/10 text-[#0d1c2e] dark:text-slate-200 text-sm font-medium border border-[#c7c4d8] dark:border-white/10 transition-colors cursor-pointer"
                    >
                        <Link2 className="w-4 h-4 text-[#4f46e5] dark:text-indigo-400" />
                        <span>Link Bank via Setu AA</span>
                    </button>

                    <button
                        onClick={() => handlePayEmi(firstLoan?.application_id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#059669] hover:bg-[#006c4a] dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white dark:text-slate-950 text-sm font-semibold transition-colors glow-emerald cursor-pointer"
                    >
                        <CreditCard className="w-4 h-4" />
                        <span>Pay EMI</span>
                    </button>
                </div>
            </div>

            {statusMsg && (
                <div className="p-3.5 rounded-lg bg-[#82f5c1]/35 dark:bg-emerald-500/10 border border-[#059669]/30 text-[#00714e] dark:text-emerald-300 text-sm flex flex-wrap items-center justify-between gap-2">
                    <span>{statusMsg}</span>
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

            {/* Bento Row 1: Credit Score Arc (4 cols) + Cashflow Chart (8 cols) */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4 glass-card rounded-lg p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-semibold text-[#0d1c2e] dark:text-white">
                                Credit Score
                            </h2>
                            <p className="text-xs text-[#464555] dark:text-slate-400 mt-0.5">
                                CIBIL Commercial Rank
                            </p>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#82f5c1]/40 dark:bg-emerald-500/15 border border-[#059669]/25 text-[#00714e] dark:text-emerald-300 text-xs font-medium">
                            <TrendingUp className="w-3.5 h-3.5" />
                            +5 pts
                        </span>
                    </div>

                    <div className="relative flex items-center justify-center my-4">
                        <svg className="w-52 h-36 overflow-visible" viewBox="0 0 220 140">
                            <defs>
                                <linearGradient id="scoreArcGrad" x1="0%" x2="100%" y1="0%" y2="0%">
                                    <stop offset="0%" stopColor="#4f46e5" />
                                    <stop offset="100%" stopColor="#059669" />
                                </linearGradient>
                                <filter height="140%" id="arcGlow" width="140%" x="-20%" y="-20%">
                                    <feGaussianBlur result="blur" stdDeviation="4" />
                                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                                </filter>
                            </defs>
                            <path
                                d="M 25 120 A 85 85 0 0 1 195 120"
                                fill="none"
                                className="stroke-[#dce9ff] dark:stroke-white/10"
                                strokeLinecap="round"
                                strokeWidth="14"
                            />
                            <path
                                d="M 25 120 A 85 85 0 0 1 195 120"
                                fill="none"
                                filter="url(#arcGlow)"
                                stroke="url(#scoreArcGrad)"
                                strokeDasharray={arcTotal}
                                strokeDashoffset={dashOffset}
                                strokeLinecap="round"
                                strokeWidth="14"
                            />
                        </svg>
                        <div className="absolute bottom-2 text-center">
                            <div className="text-4xl font-semibold text-[#0d1c2e] dark:text-white tabular-nums tracking-[-0.02em]">
                                {creditScore}
                            </div>
                            <div className="text-xs font-medium text-[#464555] dark:text-slate-400 mt-0.5">
                                out of 900 · {creditScore >= 750 ? "Excellent" : "Good"}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#c7c4d8]/60 dark:border-white/10 text-xs">
                        <div className="flex items-center justify-between px-2.5 py-1.5 rounded bg-[#eff4ff] dark:bg-white/[0.03]">
                            <span className="text-[#464555] dark:text-slate-400">Utilization</span>
                            <span className="font-semibold text-[#059669] dark:text-emerald-400 tabular-nums">
                                18%
                            </span>
                        </div>
                        <div className="flex items-center justify-between px-2.5 py-1.5 rounded bg-[#eff4ff] dark:bg-white/[0.03]">
                            <span className="text-[#464555] dark:text-slate-400">On-Time</span>
                            <span className="font-semibold text-[#0d1c2e] dark:text-white tabular-nums">
                                100%
                            </span>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-8 glass-card rounded-lg p-4 flex flex-col justify-between">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div>
                            <h2 className="text-base font-semibold text-[#0d1c2e] dark:text-white">
                                Monthly Cashflow &amp; EMI Breakdown
                            </h2>
                            <p className="text-xs text-[#464555] dark:text-slate-400 mt-0.5">
                                6-month treasury inflows vs. institutional debt service
                            </p>
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                            <span className="flex items-center gap-1.5 text-[#464555] dark:text-slate-300">
                                <span className="w-2.5 h-2.5 rounded-sm bg-[#059669] dark:bg-emerald-400 dark:shadow-[0_0_8px_#10b981]" />
                                Inflow
                            </span>
                            <span className="flex items-center gap-1.5 text-[#464555] dark:text-slate-300">
                                <span className="w-2.5 h-2.5 rounded-sm bg-[#4f46e5] dark:bg-indigo-400 dark:shadow-[0_0_8px_#6366f1]" />
                                EMI Outflow
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-6 gap-3 sm:gap-5 items-end h-44 pt-4 pb-2 px-2 border-b border-[#c7c4d8]/60 dark:border-white/10">
                        {cashflowMonths.map((item) => (
                            <div key={item.month} className="flex flex-col items-center gap-2 h-full justify-end">
                                <div className="w-full flex items-end justify-center gap-1.5 h-32">
                                    <div
                                        className="w-3 sm:w-4 rounded-t bg-gradient-to-t from-[#059669] to-[#34d399] dark:shadow-[0_0_14px_rgba(16,185,129,0.4)]"
                                        style={{ height: `${item.inflow}%` }}
                                    />
                                    <div
                                        className="w-3 sm:w-4 rounded-t bg-gradient-to-t from-[#3525cd] to-[#6366f1] dark:shadow-[0_0_14px_rgba(99,102,241,0.4)]"
                                        style={{ height: `${item.outflow}%` }}
                                    />
                                </div>
                                <span
                                    className={`text-[11px] ${item.active
                                            ? "font-semibold text-[#0d1c2e] dark:text-white"
                                            : "font-medium text-[#464555] dark:text-slate-400"
                                        }`}
                                >
                                    {item.month}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-3 text-xs">
                        <div className="text-[#464555] dark:text-slate-400">
                            Avg. Monthly Surplus:{" "}
                            <span className="text-[#059669] dark:text-emerald-400 font-semibold tabular-nums">
                                {formatINR((user?.monthly_income || 85000) - (ongoing.summary?.total_monthly_emi || 0))}
                            </span>
                        </div>
                        <div className="text-[#464555] dark:text-slate-400">
                            Debt Service Coverage:{" "}
                            <span className="text-[#3525cd] dark:text-indigo-300 font-semibold tabular-nums">
                                4.2x
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Bento Row 2: 3 KPI Metric Cards */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass-card rounded-lg p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-medium text-[#464555] dark:text-slate-400">
                            Total Liquid Balance
                        </span>
                        <Wallet className="w-5 h-5 text-[#059669] dark:text-emerald-400" />
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                        <div className="text-2xl font-semibold text-[#0d1c2e] dark:text-white tabular-nums tracking-[-0.015em]">
                            {formatINR(accountsData.total_liquid_balance)}
                        </div>
                        <span className="px-2 py-0.5 rounded bg-[#82f5c1]/40 dark:bg-emerald-500/10 border border-[#059669]/25 text-[#00714e] dark:text-emerald-300 text-xs font-medium">
                            via Setu AA
                        </span>
                    </div>
                </div>

                <div className="glass-card rounded-lg p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-medium text-[#464555] dark:text-slate-400">
                            Active Loan Debt
                        </span>
                        <Receipt className="w-5 h-5 text-[#4f46e5] dark:text-indigo-400" />
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                        <div className="text-2xl font-semibold text-[#0d1c2e] dark:text-white tabular-nums tracking-[-0.015em]">
                            {formatINR(ongoing.summary?.total_active_debt)}
                        </div>
                        <span className="px-2 py-0.5 rounded bg-[#eff4ff] dark:bg-white/5 border border-[#c7c4d8] dark:border-white/10 text-[#464555] dark:text-slate-300 text-xs font-medium">
                            {ongoing.summary?.active_loan_count || 0} Active
                        </span>
                    </div>
                </div>

                <div className="glass-card rounded-lg p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-medium text-[#464555] dark:text-slate-400">
                            Monthly EMI
                        </span>
                        <CalendarDays className="w-5 h-5 text-[#4f46e5] dark:text-indigo-400" />
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                        <div className="text-2xl font-semibold text-[#0d1c2e] dark:text-white tabular-nums tracking-[-0.015em]">
                            {formatINR(ongoing.summary?.total_monthly_emi)}
                        </div>
                        <span className="px-2 py-0.5 rounded bg-[#e2dfff] dark:bg-indigo-500/15 border border-[#4f46e5]/25 text-[#3323cc] dark:text-indigo-300 text-xs font-medium">
                            {firstLoan?.ongoing_stats?.next_emi_date || "No Due"}
                        </span>
                    </div>
                </div>
            </section>

            {/* Bento Row 3: Setu AA Verified Bank Accounts + Payoff Accelerator */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-7 glass-card rounded-lg p-4 flex flex-col justify-between">
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <div>
                                <h2 className="text-base font-semibold text-[#0d1c2e] dark:text-white">
                                    Verify Bank Account via Setu AA
                                </h2>
                                <p className="text-xs text-[#464555] dark:text-slate-400 mt-0.5">
                                    Real-time institutional liquidity &amp; cashflow verification
                                </p>
                            </div>
                            <button
                                onClick={handleSetuLink}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#4f46e5] hover:bg-[#3525cd] text-white text-xs font-medium transition-colors glow-indigo cursor-pointer"
                            >
                                <Link2 className="w-4 h-4" />
                                <span>Link Bank via Setu</span>
                            </button>
                        </div>

                        {accountsData.accounts?.length > 0 ? (
                            <div className="space-y-2.5">
                                {accountsData.accounts.slice(0, 3).map((acc) => (
                                    <div
                                        key={acc.id}
                                        className="flex items-center justify-between p-3 rounded-lg bg-[#eff4ff] dark:bg-[#090d16]/70 border border-[#c7c4d8]/70 dark:border-white/10"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-white dark:bg-[#111827] border border-[#c7c4d8] dark:border-white/10 flex items-center justify-center text-[#4f46e5] dark:text-indigo-400">
                                                <Landmark className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-semibold text-[#0d1c2e] dark:text-white">
                                                    {acc.bank_name}
                                                </div>
                                                <div className="text-xs text-[#464555] dark:text-slate-400 tabular-nums">
                                                    {acc.account_number} · {acc.account_type}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-semibold text-[#0d1c2e] dark:text-white tabular-nums hidden sm:inline">
                                                {formatINR(acc.balance)}
                                            </span>
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#82f5c1]/40 dark:bg-emerald-500/15 border border-[#059669]/25 text-[#00714e] dark:text-emerald-300 text-xs font-medium">
                                                <CheckCircle2 className="w-3.5 h-3.5" />
                                                {acc.is_verified ? "Verified" : "Linked"}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-6 rounded-lg border border-dashed border-[#c7c4d8] dark:border-white/15 text-center text-sm text-[#464555] dark:text-slate-400">
                                No linked accounts yet. Click <strong>Link Bank via Setu</strong> above!
                            </div>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-5 glass-card rounded-lg p-4 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-base font-semibold text-[#0d1c2e] dark:text-white">
                                    Payoff Accelerator
                                </h2>
                                <p className="text-xs text-[#464555] dark:text-slate-400 mt-0.5">
                                    Simulate extra monthly principal payments
                                </p>
                            </div>
                            <Zap className="w-5 h-5 text-[#059669] dark:text-emerald-400" />
                        </div>

                        <div className="mb-5">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs font-medium text-[#464555] dark:text-slate-300">
                                    Extra Monthly Payment
                                </span>
                                <span className="text-sm font-semibold text-[#3525cd] dark:text-indigo-300 tabular-nums">
                                    {formatINR(extraPayment)} / mo
                                </span>
                            </div>
                            <input
                                type="range"
                                min="1000"
                                max="25000"
                                step="1000"
                                value={extraPayment}
                                onChange={(e) => setExtraPayment(Number(e.target.value))}
                                className="w-full sphere-slider cursor-pointer"
                            />
                            <div className="flex justify-between text-[11px] text-[#464555] dark:text-slate-400 mt-1.5 tabular-nums">
                                <span>₹1,000</span>
                                <span>₹25,000</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#c7c4d8]/60 dark:border-white/10">
                        <div className="p-3 rounded-lg bg-[#82f5c1]/30 dark:bg-emerald-500/10 border border-[#059669]/25">
                            <div className="text-xs font-medium text-[#00714e] dark:text-emerald-300">
                                Time Saved
                            </div>
                            <div className="text-xl font-semibold text-[#0d1c2e] dark:text-white tabular-nums mt-0.5">
                                {accelerator?.months_saved || 0} Months
                            </div>
                        </div>
                        <div className="p-3 rounded-lg bg-[#e2dfff]/50 dark:bg-indigo-500/10 border border-[#4f46e5]/25">
                            <div className="text-xs font-medium text-[#3323cc] dark:text-indigo-300">
                                Interest Saved
                            </div>
                            <div className="text-xl font-semibold text-[#0d1c2e] dark:text-white tabular-nums mt-0.5">
                                {formatINR(accelerator?.interest_saved)}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Bento Row 4: Ongoing Loans & EMI Tracker */}
            <section className="glass-card rounded-lg overflow-hidden">
                <div className="px-4 py-3.5 border-b border-[#c7c4d8]/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-base font-semibold text-[#0d1c2e] dark:text-white">
                            Ongoing Loans &amp; EMI Tracker
                        </h2>
                        <p className="text-xs text-[#464555] dark:text-slate-400 mt-0.5">
                            Active institutional credit facilities and upcoming repayments
                        </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-[#eff4ff] dark:bg-white/5 border border-[#c7c4d8] dark:border-white/10 text-xs font-medium text-[#464555] dark:text-slate-300">
                        {ongoing.ongoing_loans?.length || 0} Active Facility
                    </span>
                </div>

                <div className="overflow-x-auto">
                    {loading ? (
                        <p className="p-4 text-sm text-[#464555] dark:text-slate-400">Loading...</p>
                    ) : ongoing.ongoing_loans?.length > 0 ? (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-[#c7c4d8]/70 dark:border-white/10 bg-[#eff4ff] dark:bg-white/[0.02]">
                                    <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400">
                                        Application ID
                                    </th>
                                    <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400">
                                        Bank Name
                                    </th>
                                    <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400 text-right">
                                        Principal Remaining
                                    </th>
                                    <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400">
                                        Next EMI Date
                                    </th>
                                    <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400 text-right">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#c7c4d8]/60 dark:divide-white/10">
                                {ongoing.ongoing_loans.map((loan) => (
                                    <tr
                                        key={loan.application_id}
                                        className="hover:bg-[#eff4ff]/60 dark:hover:bg-white/[0.03] transition-colors"
                                    >
                                        <td className="py-3.5 px-4 text-sm font-semibold text-[#0d1c2e] dark:text-white tabular-nums">
                                            {loan.application_id}
                                        </td>
                                        <td className="py-3.5 px-4 text-sm text-[#0d1c2e] dark:text-slate-200">
                                            {loan.bank_name}
                                        </td>
                                        <td className="py-3.5 px-4 text-sm font-semibold text-[#0d1c2e] dark:text-white text-right tabular-nums">
                                            {formatINR(loan.ongoing_stats?.principal_remaining || loan.loan_amount)}
                                        </td>
                                        <td className="py-3.5 px-4 text-sm text-[#464555] dark:text-slate-300 tabular-nums">
                                            {loan.ongoing_stats?.next_emi_date || "—"}
                                        </td>
                                        <td className="py-3.5 px-4 text-right">
                                            <button
                                                onClick={() => handlePayEmi(loan.application_id)}
                                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#059669] hover:bg-[#006c4a] dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white dark:text-slate-950 text-xs font-semibold transition-colors glow-emerald cursor-pointer"
                                            >
                                                Pay EMI ({formatINR(loan.emi_amount)})
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="p-4 text-sm text-[#464555] dark:text-slate-400">
                            No approved ongoing loans yet. Click <strong>Apply for Loan</strong> above to submit one!
                        </p>
                    )}
                </div>
            </section>
        </div>
    );
}
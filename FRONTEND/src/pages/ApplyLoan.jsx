import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, FilePlus2, ArrowLeft, ShieldAlert } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function ApplyLoan() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, updateUser } = useAuth();
    const preselected = location.state?.selectedBank;

    const [banks, setBanks] = useState([]);
    const [form, setForm] = useState({
        bank_id: preselected?.id || "",
        bank_name: preselected?.bank_name?.trim() || "State Bank of India",
        loan_type: preselected?.loan_type || "Personal Loan",
        loan_amount: location.state?.loanAmount || 500000,
        tenure_months: location.state?.tenureMonths || 36,
        interest_rate: preselected?.interest_rate_min || 10.5,
        purpose: "Personal Expenditure",
        employment_status: "Salaried",
        annual_income: 1000000,
        existing_emi: 0,
    });

    const [receipt, setReceipt] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [otp, setOtp] = useState("");
    const [demoOtp, setDemoOtp] = useState("");
    const [otpMsg, setOtpMsg] = useState("");
    const [verifying, setVerifying] = useState(false);

    const handleSendOtp = async () => {
        setError("");
        setOtpMsg("");
        try {
            const res = await api.post("/auth/resend-otp", { email: user?.email });
            setDemoOtp(res.data.demo_otp || "");
            setOtpMsg(res.data.message || "OTP sent!");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to send OTP.");
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError("");
        setVerifying(true);
        try {
            await api.post("/auth/verify-otp", { email: user?.email, otp });
            updateUser({ is_verified: true });
            setOtpMsg("Phone verified! You can now submit your loan application.");
            setDemoOtp("");
            setOtp("");
        } catch (err) {
            setError(err.response?.data?.message || "Invalid OTP.");
        } finally {
            setVerifying(false);
        }
    };

    useEffect(() => {
        api.get("/banks/products").then((res) => {
            const list = res.data.products || [];
            setBanks(list);
            if (!preselected && list.length > 0) {
                setForm((prev) => ({
                    ...prev,
                    bank_id: list[0].id,
                    bank_name: list[0].bank_name.trim(),
                    loan_type: list[0].loan_type,
                    interest_rate: list[0].interest_rate_min,
                }));
            }
        });
    }, []);

    const handleBankSelect = (e) => {
        const selectedId = Number(e.target.value);
        const found = banks.find((b) => b.id === selectedId);
        if (found) {
            setForm((prev) => ({
                ...prev,
                bank_id: found.id,
                bank_name: found.bank_name.trim(),
                loan_type: found.loan_type,
                interest_rate: found.interest_rate_min,
            }));
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    // Live EMI preview
    const principal = parseFloat(form.loan_amount) || 0;
    const monthlyRate = (parseFloat(form.interest_rate) || 0) / 12 / 100;
    const tenure = parseInt(form.tenure_months, 10) || 1;
    const estimatedEmi =
        monthlyRate === 0
            ? Math.round(principal / tenure)
            : Math.round(
                (principal * monthlyRate * Math.pow(1 + monthlyRate, tenure)) /
                (Math.pow(1 + monthlyRate, tenure) - 1)
            );

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const payload = {
                ...form,
                bank_id: form.bank_id ? Number(form.bank_id) : null,
                loan_amount: Number(form.loan_amount),
                tenure_months: Number(form.tenure_months),
                interest_rate: Number(form.interest_rate),
                annual_income: Number(form.annual_income),
                existing_emi: Number(form.existing_emi),
            };
            const res = await api.post("/loans/apply", payload);
            setReceipt(res.data);
        } catch (err) {
            setError(err.response?.data?.message || "Error submitting loan application.");
        } finally {
            setLoading(false);
        }
    };

    if (receipt) {
        return (
            <div className="max-w-xl mx-auto glass-card rounded-lg p-6 space-y-5">
                <div className="flex items-center gap-3 text-[#059669] dark:text-emerald-400">
                    <CheckCircle2 className="w-8 h-8" />
                    <div>
                        <h1 className="text-xl font-semibold text-[#0d1c2e] dark:text-white">
                            Loan Application Submitted!
                        </h1>
                        <p className="text-xs text-[#464555] dark:text-slate-400">
                            Dispatched to {form.bank_name} via Lending Gateway
                        </p>
                    </div>
                </div>

                <div className="p-4 rounded-lg bg-[#eff4ff] dark:bg-[#090d16] border border-[#c7c4d8] dark:border-white/10 space-y-2.5 text-sm">
                    <div className="flex justify-between">
                        <span className="text-[#464555] dark:text-slate-400">Internal Application ID</span>
                        <span className="font-semibold tabular-nums">{receipt.internal_application_id}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[#464555] dark:text-slate-400">Bank Tracking ID</span>
                        <span className="font-semibold text-[#4f46e5] dark:text-indigo-400 tabular-nums">
                            {receipt.bank_tracking_id}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-[#464555] dark:text-slate-400">Gateway Status</span>
                        <span className="px-2 py-0.5 rounded bg-[#82f5c1]/40 dark:bg-emerald-500/15 text-[#00714e] dark:text-emerald-300 text-xs font-semibold">
                            {receipt.bank_status}
                        </span>
                    </div>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={() => navigate("/applications")}
                        className="flex-1 py-2.5 rounded bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold cursor-pointer"
                    >
                        View My Applications
                    </button>
                    <button
                        onClick={() => navigate("/")}
                        className="px-4 py-2.5 rounded border border-[#c7c4d8] dark:border-white/15 text-sm font-medium cursor-pointer"
                    >
                        Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-5">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-[-0.015em] text-[#0d1c2e] dark:text-white">
                        Apply for Loan
                    </h1>
                    <p className="text-sm text-[#464555] dark:text-slate-400 mt-0.5">
                        Submit directly to your chosen Indian bank via Sphere Lending Gateway.
                    </p>
                </div>
                <button
                    onClick={() => navigate("/banks")}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4f46e5] dark:text-indigo-400 hover:underline cursor-pointer"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Marketplace</span>
                </button>
            </div>

            {!user?.is_verified && (
                <div className="glass-card rounded-lg p-5 border-amber-500/40 bg-amber-500/5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0" />
                            <div>
                                <h2 className="text-sm font-semibold text-[#0d1c2e] dark:text-white">
                                    Phone Verification Required
                                </h2>
                                <p className="text-xs text-[#464555] dark:text-slate-400">
                                    Verify {user?.phone_number || "your phone"} via OTP before submitting a loan.
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleSendOtp}
                            className="px-3.5 py-1.5 rounded bg-[#4f46e5] hover:bg-[#3525cd] text-white text-xs font-semibold cursor-pointer"
                        >
                            Send OTP
                        </button>
                    </div>

                    {demoOtp && (
                        <div className="p-2.5 rounded bg-[#82f5c1]/35 dark:bg-emerald-500/10 border border-[#059669]/30 text-[#00714e] dark:text-emerald-300 text-xs flex items-center justify-between">
                            <span>Sandbox Demo OTP: <strong>{demoOtp}</strong></span>
                            <button
                                type="button"
                                onClick={() => setOtp(demoOtp)}
                                className="underline font-semibold cursor-pointer"
                            >
                                Auto-fill
                            </button>
                        </div>
                    )}

                    {(demoOtp || otpMsg) && (
                        <form onSubmit={handleVerifyOtp} className="flex gap-2">
                            <input
                                type="text"
                                required
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="Enter 6-digit OTP"
                                className="flex-1 px-3 py-1.5 rounded border border-[#c7c4d8] dark:border-white/10 bg-white dark:bg-[#090d16] text-sm tabular-nums"
                            />
                            <button
                                type="submit"
                                disabled={verifying}
                                className="px-4 py-1.5 rounded bg-[#059669] hover:bg-[#006c4a] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                            >
                                {verifying ? "Verifying..." : "Verify Phone"}
                            </button>
                        </form>
                    )}
                </div>
            )}

            {otpMsg && user?.is_verified && (
                <div className="p-3.5 rounded-lg bg-[#82f5c1]/35 dark:bg-emerald-500/10 border border-[#059669]/30 text-[#00714e] dark:text-emerald-300 text-sm">
                    {otpMsg}
                </div>
            )}

            {error && (
                <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="glass-card rounded-lg p-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1.5">
                            Select Bank Product
                        </label>
                        <select
                            value={form.bank_id}
                            onChange={handleBankSelect}
                            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm focus:outline-none focus:border-[#4f46e5]"
                        >
                            {banks.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.bank_name} — {b.loan_type} ({b.interest_rate_min}%)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1.5">
                            Loan Type
                        </label>
                        <input
                            type="text"
                            name="loan_type"
                            required
                            value={form.loan_type}
                            onChange={handleChange}
                            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm focus:outline-none focus:border-[#4f46e5]"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1.5">
                            Loan Amount (₹)
                        </label>
                        <input
                            type="number"
                            name="loan_amount"
                            required
                            min="10000"
                            value={form.loan_amount}
                            onChange={handleChange}
                            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm tabular-nums focus:outline-none focus:border-[#4f46e5]"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1.5">
                            Tenure (Months)
                        </label>
                        <input
                            type="number"
                            name="tenure_months"
                            required
                            min="6"
                            max="360"
                            value={form.tenure_months}
                            onChange={handleChange}
                            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm tabular-nums focus:outline-none focus:border-[#4f46e5]"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1.5">
                            Interest Rate (% p.a.)
                        </label>
                        <input
                            type="number"
                            step="0.05"
                            name="interest_rate"
                            required
                            value={form.interest_rate}
                            onChange={handleChange}
                            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm tabular-nums focus:outline-none focus:border-[#4f46e5]"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1.5">
                            Annual Income (₹)
                        </label>
                        <input
                            type="number"
                            name="annual_income"
                            value={form.annual_income}
                            onChange={handleChange}
                            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm tabular-nums focus:outline-none focus:border-[#4f46e5]"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1.5">
                            Employment Status
                        </label>
                        <select
                            name="employment_status"
                            value={form.employment_status}
                            onChange={handleChange}
                            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm focus:outline-none focus:border-[#4f46e5]"
                        >
                            <option value="Salaried">Salaried</option>
                            <option value="Self-Employed">Self-Employed</option>
                            <option value="Business Owner">Business Owner</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-[#464555] dark:text-slate-400 mb-1.5">
                            Purpose
                        </label>
                        <input
                            type="text"
                            name="purpose"
                            value={form.purpose}
                            onChange={handleChange}
                            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm focus:outline-none focus:border-[#4f46e5]"
                        />
                    </div>
                </div>

                {/* Live EMI Preview Strip */}
                <div className="p-4 rounded-lg bg-[#eff4ff] dark:bg-[#090d16] border border-[#c7c4d8]/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-xs text-[#464555] dark:text-slate-400">Estimated Monthly EMI</p>
                        <p className="text-2xl font-semibold text-[#059669] dark:text-emerald-400 tabular-nums">
                            ₹{estimatedEmi.toLocaleString("en-IN")} / mo
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold transition-colors glow-indigo cursor-pointer disabled:opacity-50"
                    >
                        <FilePlus2 className="w-4 h-4" />
                        <span>{loading ? "Submitting to Bank..." : "Submit Loan Application"}</span>
                    </button>
                </div>
            </form>
        </div>
    );
}
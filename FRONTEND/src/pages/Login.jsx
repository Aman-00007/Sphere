import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sun, Moon, ShieldCheck, ArrowRight, CheckCircle2, Eye, EyeOff } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Login() {
    const [mode, setMode] = useState("login"); // 'login' | 'register' | 'otp'
    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        email: "",
        phone_number: "",
        password: "",
        pan_number: "",
        monthly_income: "85000",
    });
    const [otp, setOtp] = useState("");
    const [demoOtp, setDemoOtp] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const { login } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const res = await api.post("/auth/login", {
                email: form.email,
                password: form.password,
            });
            login(res.data.token, res.data.user);
            navigate("/");
        } catch (err) {
            setError(err.response?.data?.message || "Login failed. Check your credentials.");
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const res = await api.post("/auth/register", form);
            login(res.data.token, res.data.user);
            setDemoOtp(res.data.demo_otp || "");
            setMode("otp");
        } catch (err) {
            setError(err.response?.data?.message || "Registration failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await api.post("/auth/verify-otp", {
                email: form.email,
                otp,
            });
            navigate("/");
        } catch (err) {
            setError(err.response?.data?.message || "Invalid OTP.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col justify-between bg-slate-50 text-slate-900 dark:bg-[#090b10] dark:text-slate-100 p-6 transition-colors duration-200">
            {/* Top Bar */}
            <div className="max-w-6xl w-full mx-auto flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-500/30">
                        <span className="text-white font-bold text-lg">S</span>
                    </div>
                    <span className="text-xl font-bold tracking-tight">Sphere</span>
                </div>

                <button
                    onClick={toggleTheme}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161b26] text-xs font-medium cursor-pointer"
                >
                    {theme === "dark" ? (
                        <>
                            <Sun className="w-4 h-4 text-amber-400" />
                            <span>Light</span>
                        </>
                    ) : (
                        <>
                            <Moon className="w-4 h-4 text-indigo-600" />
                            <span>Dark</span>
                        </>
                    )}
                </button>
            </div>

            {/* Center Auth Card */}
            <div className="max-w-md w-full mx-auto my-8 bg-white dark:bg-[#111520] border border-slate-200 dark:border-slate-800 rounded-2xl p-7 shadow-xl shadow-slate-200/50 dark:shadow-black/40">
                <div className="mb-6">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium mb-3">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>RBI-Compliant AA & Lending</span>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        {mode === "login" && "Welcome back to Sphere"}
                        {mode === "register" && "Create your Sphere account"}
                        {mode === "otp" && "Verify your phone number"}
                    </h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {mode === "login" && "Sign in to manage loans, EMIs, and bank accounts."}
                        {mode === "register" && "Get instant loan recommendations across Indian banks."}
                        {mode === "otp" && `Enter the 6-digit OTP sent to ${form.phone_number}`}
                    </p>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
                        {error}
                    </div>
                )}

                {mode === "login" && (
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium mb-1.5">Email</label>
                            <input
                                type="email"
                                name="email"
                                required
                                value={form.email}
                                onChange={handleChange}
                                placeholder="user@sphere.com"
                                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0b0e16] text-sm focus:outline-none focus:border-indigo-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium mb-1.5">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    required
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0b0e16] text-sm focus:outline-none focus:border-indigo-500"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                        >
                            <span>{loading ? "Signing in..." : "Sign In"}</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </form>
                )}

                {mode === "register" && (
                    <form onSubmit={handleRegister} className="space-y-3.5">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium mb-1">First Name</label>
                                <input
                                    type="text"
                                    name="first_name"
                                    required
                                    value={form.first_name}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0b0e16] text-sm focus:outline-none focus:border-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium mb-1">Last Name</label>
                                <input
                                    type="text"
                                    name="last_name"
                                    required
                                    value={form.last_name}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0b0e16] text-sm focus:outline-none focus:border-indigo-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium mb-1">Email</label>
                            <input
                                type="email"
                                name="email"
                                required
                                value={form.email}
                                onChange={handleChange}
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0b0e16] text-sm focus:outline-none focus:border-indigo-500"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium mb-1">Phone Number</label>
                                <input
                                    type="text"
                                    name="phone_number"
                                    required
                                    placeholder="+919876543210"
                                    value={form.phone_number}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0b0e16] text-sm focus:outline-none focus:border-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium mb-1">PAN Number</label>
                                <input
                                    type="text"
                                    name="pan_number"
                                    placeholder="ABCDE1234F"
                                    value={form.pan_number}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0b0e16] text-sm uppercase focus:outline-none focus:border-indigo-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium mb-1">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    required
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0b0e16] text-sm focus:outline-none focus:border-indigo-500"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition cursor-pointer disabled:opacity-50"
                        >
                            {loading ? "Creating Account..." : "Create Account & Send OTP"}
                        </button>
                    </form>
                )}

                {mode === "otp" && (
                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                        {demoOtp && (
                            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center justify-between">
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

                        <div>
                            <label className="block text-xs font-medium mb-1.5">6-Digit OTP</label>
                            <input
                                type="text"
                                required
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="123456"
                                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0b0e16] text-center tracking-widest text-lg font-bold focus:outline-none focus:border-indigo-500"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                        >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{loading ? "Verifying..." : "Verify & Enter Dashboard"}</span>
                        </button>
                    </form>
                )}

                {/* Mode Switcher */}
                {mode !== "otp" && (
                    <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-5">
                        {mode === "login" ? "New to Sphere? " : "Already have an account? "}
                        <button
                            type="button"
                            onClick={() => {
                                setError("");
                                setMode(mode === "login" ? "register" : "login");
                            }}
                            className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
                        >
                            {mode === "login" ? "Create an account" : "Sign in"}
                        </button>
                    </p>
                )}
            </div>

            <p className="text-center text-xs text-slate-400">
                Sphere FinTech Platform • Built for Indian Banking & OCEN
            </p>
        </div>
    );
}
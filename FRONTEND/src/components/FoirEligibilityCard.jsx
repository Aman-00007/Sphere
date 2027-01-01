import { Calculator, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

export default function FoirEligibilityCard({
  annualIncome,
  existingEmi,
  creditScore = 750,
  annualRate,
  tenureMonths,
  requestedAmount,
  estimatedEmi,
  onUseMaxAmount,
}) {
  const monthlyIncome = Math.max(0, (parseFloat(annualIncome) || 0) / 12);
  const currentEmi = Math.max(0, parseFloat(existingEmi) || 0);
  const reqAmount = Math.max(0, parseFloat(requestedAmount) || 0);
  const score = parseInt(creditScore, 10) || 750;
  const r = (parseFloat(annualRate) || 0) / 12 / 100;
  const n = Math.max(1, parseInt(tenureMonths, 10) || 1);

  // Underwriting FOIR cap based on Credit Score
  const foirCapPct = score >= 750 ? 55 : score >= 700 ? 50 : 40;
  const maxTotalEmi = monthlyIncome * (foirCapPct / 100);
  const availableEmi = Math.max(0, maxTotalEmi - currentEmi);

  // Inverse EMI formula for maximum eligible loan principal
  const maxEligibleLoan =
    availableEmi <= 0
      ? 0
      : r === 0
        ? Math.floor(availableEmi * n)
        : Math.floor(
            availableEmi * ((Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n)))
          );

  const projectedFoir =
    monthlyIncome > 0 ? ((currentEmi + estimatedEmi) / monthlyIncome) * 100 : 0;

  const roundedFoir = Math.round(projectedFoir * 10) / 10;
  const isEligible = reqAmount <= maxEligibleLoan && availableEmi > 0;
  const isBorderline = !isEligible && roundedFoir <= foirCapPct + 10 && monthlyIncome > 0;

  const formatINR = (num) => `₹${Number(num || 0).toLocaleString("en-IN")}`;

  const barWidth = Math.min(100, Math.max(0, roundedFoir));
  const barColor = isEligible
    ? "bg-[#059669]"
    : isBorderline
      ? "bg-amber-500"
      : "bg-rose-500";

  return (
    <div className="p-4 rounded-lg bg-[#eff4ff] dark:bg-[#090d16] border border-[#c7c4d8] dark:border-white/10 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-[#4f46e5] dark:text-indigo-400" />
          <h3 className="text-sm font-semibold text-[#0d1c2e] dark:text-white">
            FOIR Eligibility &amp; Max Loan Check
          </h3>
        </div>

        {isEligible ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#82f5c1]/40 dark:bg-emerald-500/15 text-[#00714e] dark:text-emerald-300 text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" /> Eligible
          </span>
        ) : isBorderline ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300 text-xs font-semibold">
            <AlertTriangle className="w-3.5 h-3.5" /> Borderline
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-semibold">
            <XCircle className="w-3.5 h-3.5" /> Exceeds Limit
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-2.5 rounded bg-white dark:bg-[#111827] border border-[#c7c4d8]/60 dark:border-white/10">
          <p className="text-[#464555] dark:text-slate-400">Max Eligible Loan</p>
          <p className="text-base font-semibold text-[#059669] dark:text-emerald-400 tabular-nums mt-0.5">
            {formatINR(maxEligibleLoan)}
          </p>
        </div>

        <div className="p-2.5 rounded bg-white dark:bg-[#111827] border border-[#c7c4d8]/60 dark:border-white/10">
          <p className="text-[#464555] dark:text-slate-400">Available EMI Capacity</p>
          <p className="text-base font-semibold text-[#0d1c2e] dark:text-white tabular-nums mt-0.5">
            {formatINR(Math.round(availableEmi))}/mo
          </p>
        </div>

        <div className="p-2.5 rounded bg-white dark:bg-[#111827] border border-[#c7c4d8]/60 dark:border-white/10">
          <p className="text-[#464555] dark:text-slate-400">FOIR Ratio (Cap {foirCapPct}%)</p>
          <p className="text-base font-semibold tabular-nums mt-0.5">
            {roundedFoir}%
          </p>
        </div>
      </div>

      {/* FOIR Progress Bar */}
      <div className="space-y-1">
        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${barColor}`}
            style={{ width: `${barWidth}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#464555] dark:text-slate-400">
          <span>
            Based on Credit Score <strong>{score}</strong> (allowed FOIR: {foirCapPct}% of{" "}
            {formatINR(Math.round(monthlyIncome))}/mo)
          </span>
          {!isEligible && maxEligibleLoan > 0 && (
            <button
              type="button"
              onClick={() => onUseMaxAmount?.(maxEligibleLoan)}
              className="text-[#4f46e5] dark:text-indigo-400 font-semibold hover:underline cursor-pointer"
            >
              Use Max Eligible ({formatINR(maxEligibleLoan)})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { X, Printer, FileCheck2, CalendarRange } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AmortizationModal({ loan, onClose }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("schedule"); // 'schedule' | 'letter'

  const { rows, totalInterest, totalPayable, monthlyEmi } = useMemo(() => {
    if (!loan) return { rows: [], totalInterest: 0, totalPayable: 0, monthlyEmi: 0 };

    const principal = parseFloat(loan.loan_amount) || 0;
    const annualRate = parseFloat(loan.interest_rate) || 0;
    const tenure = parseInt(loan.tenure_months, 10) || 1;
    const r = annualRate / 12 / 100;

    const emi =
      parseFloat(loan.emi_amount) ||
      (r === 0
        ? Math.round(principal / tenure)
        : Math.round((principal * r * Math.pow(1 + r, tenure)) / (Math.pow(1 + r, tenure) - 1)));

    let balance = principal;
    let interestSum = 0;
    const schedule = [];

    for (let month = 1; month <= tenure; month++) {
      const opening = balance;
      const interest = Math.round(opening * r);
      let principalPaid = emi - interest;
      let payment = emi;

      if (month === tenure || principalPaid > opening) {
        principalPaid = opening;
        payment = opening + interest;
      }

      const closing = Math.max(0, Math.round(opening - principalPaid));
      interestSum += interest;

      schedule.push({
        month,
        opening: Math.round(opening),
        payment: Math.round(payment),
        principal: Math.round(principalPaid),
        interest,
        closing,
      });

      balance = closing;
      if (balance <= 0) break;
    }

    return {
      rows: schedule,
      totalInterest: Math.round(interestSum),
      totalPayable: Math.round(principal + interestSum),
      monthlyEmi: Math.round(emi),
    };
  }, [loan]);

  if (!loan) return null;

  const formatINR = (num) => `₹${Number(num || 0).toLocaleString("en-IN")}`;
  const borrowerName = `${user?.first_name || "Sphere"} ${user?.last_name || "Customer"}`.trim();
  const sanctionDate = loan.updated_at
    ? new Date(loan.updated_at).toLocaleDateString("en-IN")
    : new Date().toLocaleDateString("en-IN");

  const handlePrint = () => {
    const printWin = window.open("", "_blank", "width=900,height=700");
    if (!printWin) return;

    const tableRowsHtml = rows
      .map(
        (r) => `
        <tr>
          <td>${r.month}</td>
          <td style="text-align:right">${formatINR(r.opening)}</td>
          <td style="text-align:right">${formatINR(r.payment)}</td>
          <td style="text-align:right">${formatINR(r.principal)}</td>
          <td style="text-align:right">${formatINR(r.interest)}</td>
          <td style="text-align:right">${formatINR(r.closing)}</td>
        </tr>`
      )
      .join("");

    printWin.document.write(`
      <html>
        <head>
          <title>Sphere Sanction Letter - ${loan.application_id}</title>
          <style>
            body { font-family: Inter, Arial, sans-serif; color: #0d1c2e; padding: 32px; line-height: 1.5; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #4f46e5; padding-bottom: 12px; margin-bottom: 20px; }
            .brand { font-size: 22px; font-weight: 700; color: #4f46e5; }
            .badge { background: #dcfce7; color: #00714e; padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: #f8f9ff; border: 1px solid #c7c4d8; border-radius: 8px; padding: 16px; margin: 16px 0; font-size: 13px; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 12px; }
            th, td { border-bottom: 1px solid #e2e8f0; padding: 6px 8px; text-align: left; }
            th { background: #eff4ff; text-transform: uppercase; font-size: 11px; color: #464555; }
            .sig { margin-top: 32px; display: flex; justify-content: space-between; font-size: 12px; color: #464555; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="brand">Sphere — Treasury &amp; Lending</div>
              <div style="font-size:12px;color:#464555">Official Loan Sanction Summary</div>
            </div>
            <span class="badge">${loan.status}</span>
          </div>
          <p style="font-size:13px">Date: <strong>${sanctionDate}</strong></p>
          <p style="font-size:13px">Dear <strong>${borrowerName}</strong>,</p>
          <p style="font-size:13px">
            We are pleased to share the ${loan.status === "approved" ? "official sanction details" : "provisional loan summary"}
            for your <strong>${loan.loan_type}</strong> facility with <strong>${loan.bank_name}</strong>.
          </p>
          <div class="grid">
            <div><strong>Application ID:</strong> ${loan.application_id}</div>
            <div><strong>Lender:</strong> ${loan.bank_name}</div>
            <div><strong>Principal Amount:</strong> ${formatINR(loan.loan_amount)}</div>
            <div><strong>Interest Rate:</strong> ${loan.interest_rate}% p.a.</div>
            <div><strong>Tenure:</strong> ${loan.tenure_months} Months</div>
            <div><strong>Monthly EMI:</strong> ${formatINR(monthlyEmi)}</div>
            <div><strong>Total Interest:</strong> ${formatINR(totalInterest)}</div>
            <div><strong>Total Payable:</strong> ${formatINR(totalPayable)}</div>
            <div><strong>PAN Number:</strong> ${user?.pan_number || "N/A"}</div>
            <div><strong>Purpose:</strong> ${loan.purpose || "Personal Expenditure"}</div>
          </div>
          <h3 style="font-size:14px;margin-top:24px;">Repayment Amortization Schedule</h3>
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th style="text-align:right">Opening Balance</th>
                <th style="text-align:right">EMI</th>
                <th style="text-align:right">Principal</th>
                <th style="text-align:right">Interest</th>
                <th style="text-align:right">Closing Balance</th>
              </tr>
            </thead>
            <tbody>${tableRowsHtml}</tbody>
          </table>
          <div class="sig">
            <div>Authorized Signatory<br/><strong>Sphere Underwriting Desk</strong></div>
            <div>Applicant Signature<br/><strong>${borrowerName}</strong></div>
          </div>
        </body>
      </html>
    `);
    printWin.document.close();
    printWin.focus();
    printWin.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="glass-card rounded-xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#c7c4d8]/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#0d1c2e] dark:text-white">
              {loan.bank_name} — {loan.loan_type}
            </h2>
            <p className="text-xs text-[#464555] dark:text-slate-400 tabular-nums">
              {loan.application_id} · {formatINR(loan.loan_amount)} @ {loan.interest_rate}% for{" "}
              {loan.tenure_months} mos
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#4f46e5] hover:bg-[#3525cd] text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded border border-[#c7c4d8] dark:border-white/15 hover:bg-[#eff4ff] dark:hover:bg-white/10 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex gap-2 border-b border-[#c7c4d8]/70 dark:border-white/10">
          <button
            onClick={() => setActiveTab("schedule")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${activeTab === "schedule"
                ? "border-[#4f46e5] text-[#4f46e5] dark:text-indigo-400"
                : "border-transparent text-[#464555] dark:text-slate-400"
              }`}
          >
            <CalendarRange className="w-3.5 h-3.5" />
            <span>Amortization Schedule ({rows.length} mos)</span>
          </button>
          <button
            onClick={() => setActiveTab("letter")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${activeTab === "letter"
                ? "border-[#4f46e5] text-[#4f46e5] dark:text-indigo-400"
                : "border-transparent text-[#464555] dark:text-slate-400"
              }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Sanction Letter</span>
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="px-5 py-3 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#eff4ff]/60 dark:bg-[#090d16]/60 border-b border-[#c7c4d8]/60 dark:border-white/10">
          <div>
            <p className="text-[11px] text-[#464555] dark:text-slate-400">Principal</p>
            <p className="text-sm font-semibold tabular-nums">{formatINR(loan.loan_amount)}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#464555] dark:text-slate-400">Monthly EMI</p>
            <p className="text-sm font-semibold tabular-nums">{formatINR(monthlyEmi)}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#464555] dark:text-slate-400">Total Interest</p>
            <p className="text-sm font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
              {formatINR(totalInterest)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#464555] dark:text-slate-400">Total Payable</p>
            <p className="text-sm font-semibold text-[#059669] dark:text-emerald-400 tabular-nums">
              {formatINR(totalPayable)}
            </p>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === "schedule" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#c7c4d8]/70 dark:border-white/10 bg-[#eff4ff] dark:bg-white/[0.02] text-[#464555] dark:text-slate-400 uppercase">
                    <th className="py-2 px-3">Month</th>
                    <th className="py-2 px-3 text-right">Opening Balance</th>
                    <th className="py-2 px-3 text-right">EMI</th>
                    <th className="py-2 px-3 text-right">Principal</th>
                    <th className="py-2 px-3 text-right">Interest</th>
                    <th className="py-2 px-3 text-right">Closing Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#c7c4d8]/50 dark:divide-white/10">
                  {rows.map((r) => (
                    <tr
                      key={r.month}
                      className="hover:bg-[#eff4ff]/50 dark:hover:bg-white/[0.03] tabular-nums"
                    >
                      <td className="py-2 px-3 font-medium">{r.month}</td>
                      <td className="py-2 px-3 text-right">{formatINR(r.opening)}</td>
                      <td className="py-2 px-3 text-right font-semibold">{formatINR(r.payment)}</td>
                      <td className="py-2 px-3 text-right text-[#059669] dark:text-emerald-400">
                        {formatINR(r.principal)}
                      </td>
                      <td className="py-2 px-3 text-right text-amber-600 dark:text-amber-400">
                        {formatINR(r.interest)}
                      </td>
                      <td className="py-2 px-3 text-right font-medium">{formatINR(r.closing)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto p-6 rounded-lg bg-[#f8f9ff] dark:bg-[#090d16] border border-[#c7c4d8] dark:border-white/10 space-y-4 text-sm">
              <div className="flex items-start justify-between border-b border-[#c7c4d8] dark:border-white/10 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#4f46e5] dark:text-indigo-400">
                    Sphere — Treasury &amp; Lending
                  </h3>
                  <p className="text-xs text-[#464555] dark:text-slate-400">
                    {loan.status === "approved"
                      ? "Official Loan Sanction Letter"
                      : "Provisional Loan Offer Summary"}
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded bg-[#82f5c1]/40 dark:bg-emerald-500/15 text-[#00714e] dark:text-emerald-300 text-xs font-semibold uppercase">
                  {loan.status}
                </span>
              </div>

              <p className="text-xs text-[#464555] dark:text-slate-400">Date: {sanctionDate}</p>
              <p>
                Dear <strong>{borrowerName}</strong>,
              </p>
              <p className="text-[#464555] dark:text-slate-300">
                This document summarizes the key financial terms for your{" "}
                <strong>{loan.loan_type}</strong> application{" "}
                <strong className="font-mono">{loan.application_id}</strong> with{" "}
                <strong>{loan.bank_name}</strong>.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-4 rounded bg-white dark:bg-[#111827] border border-[#c7c4d8]/70 dark:border-white/10 text-xs">
                <div>
                  <span className="text-[#464555] dark:text-slate-400">PAN Number:</span>{" "}
                  <strong>{user?.pan_number || "N/A"}</strong>
                </div>
                <div>
                  <span className="text-[#464555] dark:text-slate-400">Purpose:</span>{" "}
                  <strong>{loan.purpose || "Personal Expenditure"}</strong>
                </div>
                <div>
                  <span className="text-[#464555] dark:text-slate-400">Sanctioned Amount:</span>{" "}
                  <strong className="tabular-nums">{formatINR(loan.loan_amount)}</strong>
                </div>
                <div>
                  <span className="text-[#464555] dark:text-slate-400">Interest Rate:</span>{" "}
                  <strong className="tabular-nums">{loan.interest_rate}% p.a.</strong>
                </div>
                <div>
                  <span className="text-[#464555] dark:text-slate-400">Tenure:</span>{" "}
                  <strong className="tabular-nums">{loan.tenure_months} Months</strong>
                </div>
                <div>
                  <span className="text-[#464555] dark:text-slate-400">Monthly EMI:</span>{" "}
                  <strong className="tabular-nums">{formatINR(monthlyEmi)}</strong>
                </div>
              </div>

              <p className="text-xs text-[#464555] dark:text-slate-400 pt-2">
                Note: Use the <strong>Print / Save PDF</strong> button above to download a formal
                PDF copy including the full month-by-month repayment schedule.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

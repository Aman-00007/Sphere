import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FilePlus2,
  CheckCircle2,
  Clock,
  XCircle,
  Upload,
  MessageSquareWarning,
  FileText,
  CalendarRange,
} from "lucide-react";
import api from "../api/axios";
import AmortizationModal from "../components/AmortizationModal";

export default function MyApplications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [queries, setQueries] = useState([]);
  const [docsByApp, setDocsByApp] = useState({});
  const [replyText, setReplyText] = useState({});
  const [uploadAppId, setUploadAppId] = useState(null);
  const [docType, setDocType] = useState("PAN Card");
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [scheduleLoan, setScheduleLoan] = useState(null);

  const loadData = async () => {
    try {
      const [appRes, queryRes] = await Promise.all([
        api.get("/loans/my-applications"),
        api.get("/queries/my-queries"),
      ]);
      const apps = appRes.data.applications || [];
      setApplications(apps);
      setQueries(queryRes.data.queries || []);

      // Fetch documents for each application
      const docEntries = await Promise.all(
        apps.map(async (a) => {
          try {
            const dRes = await api.get(`/documents/application/${a.application_id}`);
            return [a.application_id, dRes.data.documents || []];
          } catch {
            return [a.application_id, []];
          }
        })
      );
      setDocsByApp(Object.fromEntries(docEntries));
    } catch (err) {
      console.error("Error loading applications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePayEmi = async (applicationId) => {
    setMsg("");
    try {
      const res = await api.post("/loans/pay-emi", { applicationId });
      setMsg(res.data.message);
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.message || "Payment failed.");
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadAppId || files.length === 0) return;
    setMsg("");
    try {
      const formData = new FormData();
      formData.append("document_type", docType);
      for (const f of files) {
        formData.append("documents", f);
      }
      await api.post(`/documents/upload/${uploadAppId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMsg(`Documents uploaded for ${uploadAppId}!`);
      setUploadAppId(null);
      setFiles([]);
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.message || "Upload failed.");
    }
  };

  const handleResolveQuery = async (queryId) => {
    const user_response = replyText[queryId];
    if (!user_response?.trim()) return;
    setMsg("");
    try {
      const res = await api.put(`/queries/${queryId}/resolve`, { user_response });
      setMsg(res.data.message);
      setReplyText((prev) => ({ ...prev, [queryId]: "" }));
      loadData();
    } catch (err) {
      setMsg(err.response?.data?.message || "Failed to resolve query.");
    }
  };

  const formatINR = (num) => `₹${Number(num || 0).toLocaleString("en-IN")}`;

  const statusBadge = (status) => {
    if (status === "approved") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#82f5c1]/40 dark:bg-emerald-500/15 text-[#00714e] dark:text-emerald-300 text-xs font-medium capitalize">
          <CheckCircle2 className="w-3 h-3" /> {status}
        </span>
      );
    }
    if (status === "rejected") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-medium capitalize">
          <XCircle className="w-3 h-3" /> {status}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#e2dfff] dark:bg-indigo-500/15 text-[#3323cc] dark:text-indigo-300 text-xs font-medium capitalize">
        <Clock className="w-3 h-3" /> {status?.replace("_", " ")}
      </span>
    );
  };

  const unresolvedQueries = queries.filter((q) => !q.is_resolved);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.015em] text-[#0d1c2e] dark:text-white">
            My Loan Applications
          </h1>
          <p className="text-sm text-[#464555] dark:text-slate-400 mt-0.5">
            Track status, upload KYC documents, and respond to underwriter queries.
          </p>
        </div>

        <button
          onClick={() => navigate("/apply")}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-medium glow-indigo cursor-pointer"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>New Application</span>
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-lg bg-[#82f5c1]/35 dark:bg-emerald-500/10 border border-[#059669]/30 text-[#00714e] dark:text-emerald-300 text-sm">
          {msg}
        </div>
      )}

      {/* Unresolved Admin Queries */}
      {unresolvedQueries.length > 0 && (
        <section className="glass-card rounded-lg p-5 border-amber-500/40 bg-amber-500/5 space-y-3">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <MessageSquareWarning className="w-5 h-5" />
            <h2 className="text-base font-semibold">
              Action Required: Underwriter Queries ({unresolvedQueries.length})
            </h2>
          </div>

          <div className="space-y-3">
            {unresolvedQueries.map((q) => (
              <div
                key={q.id}
                className="p-4 rounded-lg bg-white dark:bg-[#090d16] border border-[#c7c4d8] dark:border-white/10 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{q.query_title}</span>
                  <span className="text-xs font-mono text-[#4f46e5] dark:text-indigo-400">
                    {q.application_id}
                  </span>
                </div>
                <p className="text-xs text-[#464555] dark:text-slate-300">{q.query_details}</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type your clarification or note..."
                    value={replyText[q.id] || ""}
                    onChange={(e) => setReplyText({ ...replyText, [q.id]: e.target.value })}
                    className="flex-1 px-3 py-1.5 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#111827] text-sm"
                  />
                  <button
                    onClick={() => handleResolveQuery(q.id)}
                    className="px-4 py-1.5 rounded bg-[#059669] hover:bg-[#006c4a] text-white text-xs font-semibold cursor-pointer"
                  >
                    Resolve Query
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Document Upload Box */}
      {uploadAppId && (
        <form onSubmit={handleUpload} className="glass-card rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Upload Documents for {uploadAppId}</h2>
            <button
              type="button"
              onClick={() => setUploadAppId(null)}
              className="text-xs text-[#464555] dark:text-slate-400 hover:underline cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Document Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm"
              >
                <option value="PAN Card">PAN Card</option>
                <option value="Aadhaar Card">Aadhaar Card</option>
                <option value="Salary Slip">Salary Slip (3 Months)</option>
                <option value="Bank Statement">Bank Statement</option>
                <option value="ITR-V">ITR-V</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Select PDF / Image(s)</label>
              <input
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={(e) => setFiles(Array.from(e.target.files))}
                className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded file:border-0 file:bg-[#4f46e5] file:text-white file:font-semibold cursor-pointer"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#059669] hover:bg-[#006c4a] text-white text-xs font-semibold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Selected Files</span>
          </button>
        </form>
      )}

      {/* Applications Table */}
      <div className="glass-card rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <p className="p-5 text-sm text-[#464555] dark:text-slate-400">Loading applications...</p>
          ) : applications.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#c7c4d8]/70 dark:border-white/10 bg-[#eff4ff] dark:bg-white/[0.02]">
                  <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400">
                    Application ID
                  </th>
                  <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400">
                    Bank &amp; Type
                  </th>
                  <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400 text-right">
                    Amount
                  </th>
                  <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400">
                    Documents
                  </th>
                  <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400">
                    Status
                  </th>
                  <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c7c4d8]/60 dark:divide-white/10">
                {applications.map((app) => {
                  const appDocs = docsByApp[app.application_id] || [];
                  return (
                    <tr
                      key={app.application_id}
                      className="hover:bg-[#eff4ff]/60 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 px-4 text-sm font-semibold tabular-nums">
                        {app.application_id}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-sm font-medium">{app.bank_name}</div>
                        <div className="text-xs text-[#464555] dark:text-slate-400">
                          {app.loan_type} · {app.tenure_months} mos @ {app.interest_rate}%
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-sm font-semibold text-right tabular-nums">
                        {formatINR(app.loan_amount)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-xs text-[#464555] dark:text-slate-300">
                            <FileText className="w-3.5 h-3.5" />
                            {appDocs.length}
                          </span>
                          <button
                            onClick={() => setUploadAppId(app.application_id)}
                            className="text-xs font-semibold text-[#4f46e5] dark:text-indigo-400 hover:underline cursor-pointer"
                          >
                            + Upload
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">{statusBadge(app.status)}</td>
                        <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            onClick={() => setScheduleLoan(app)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#c7c4d8] dark:border-white/15 hover:border-[#4f46e5] text-xs font-medium cursor-pointer"
                          >
                            <CalendarRange className="w-3.5 h-3.5" />
                            <span>Schedule</span>
                          </button>
                          {app.status === "approved" ? (
                            <button
                              onClick={() => handlePayEmi(app.application_id)}
                              className="px-3 py-1.5 rounded bg-[#059669] hover:bg-[#006c4a] dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
                            >
                              Pay EMI
                            </button>
                          ) : (
                            <span className="text-xs text-[#464555] dark:text-slate-400">
                              Under Review
                            </span>
                          )}
                        </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <p className="p-5 text-sm text-[#464555] dark:text-slate-400">
              No loan applications yet. Click <strong>New Application</strong> to apply!
            </p>
          )}
        </div>
      </div>

      <AmortizationModal loan={scheduleLoan} onClose={() => setScheduleLoan(null)} />
    </div>
  );
}

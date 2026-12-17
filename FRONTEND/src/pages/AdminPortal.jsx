import { useEffect, useState } from "react";
import { Check, X, ShieldCheck, MessageSquarePlus, FileCheck2, BarChart3 } from "lucide-react";
import api from "../api/axios";
import AdminBankManager from "../components/AdminBankManager";

export default function AdminPortal() {
  const [metrics, setMetrics] = useState(null);
  const [applications, setApplications] = useState([]);
  const [queryApp, setQueryApp] = useState(null);
  const [queryTitle, setQueryTitle] = useState("Missing Income Proof");
  const [queryDetails, setQueryDetails] = useState("");
  const [selectedDocsApp, setSelectedDocsApp] = useState(null);
  const [docs, setDocs] = useState([]);
  const [msg, setMsg] = useState("");
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchAll = async () => {
    try {
      const [metricsRes, appsRes] = await Promise.all([
        api.get("/admin/metrics"),
        api.get("/admin/applications"),
      ]);
      setMetrics(metricsRes.data.metrics);
      setApplications(appsRes.data.applications || []);
    } catch (err) {
      setMsg(err.response?.data?.message || "Admin access required.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const updateStatus = async (applicationId, status) => {
    setMsg("");
    try {
      await api.patch(`/admin/application/${applicationId}/status`, { status });
      setMsg(`Application ${applicationId} marked as ${status}.`);
      fetchAll();
    } catch (err) {
      setMsg(err.response?.data?.message || "Failed to update status.");
    }
  };

  const handleRaiseQuery = async (e) => {
    e.preventDefault();
    if (!queryApp) return;
    setMsg("");
    try {
      await api.post("/admin/queries", {
        applicationId: queryApp.application_id,
        queryTitle,
        queryDetails,
        missingItems: [queryTitle],
      });
      setMsg(`Query sent to applicant for ${queryApp.application_id}!`);
      setQueryApp(null);
      setQueryDetails("");
      fetchAll();
    } catch (err) {
      setMsg(err.response?.data?.message || "Failed to raise query.");
    }
  };

  const loadDocs = async (applicationId) => {
    setSelectedDocsApp(applicationId);
    try {
      const res = await api.get(`/documents/application/${applicationId}`);
      setDocs(res.data.documents || []);
    } catch {
      setDocs([]);
    }
  };

  const verifyDoc = async (docId, status) => {
    try {
      const res = await api.patch(`/documents/${docId}/verify`, { status });
      const label = res.data.already_updated
        ? `Document is already ${status}!`
        : status === "verified"
          ? "Document Verified!"
          : "Document Rejected!";
      setMsg(res.data.message || label);
      showToast(label);
      loadDocs(selectedDocsApp);
      fetchAll();
    } catch (err) {
      setMsg(err.response?.data?.message || "Document verification failed.");
    }
  };

  const formatINR = (num) => `₹${Number(num || 0).toLocaleString("en-IN")}`;

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-lg bg-[#059669] text-white text-sm font-semibold shadow-xl flex items-center gap-2 glow-emerald">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}
      <div className="flex items-center gap-2.5">
        <ShieldCheck className="w-6 h-6 text-[#4f46e5] dark:text-indigo-400" />
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.015em] text-[#0d1c2e] dark:text-white">
            Admin Underwriting Portal
          </h1>
          <p className="text-sm text-[#464555] dark:text-slate-400">
            Review loan applications, verify KYC documents, and manage missing-info queries.
          </p>
        </div>
      </div>

      {/* Live Admin Metrics */}
      {metrics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card rounded-lg p-4">
            <div className="flex items-center justify-between text-xs text-[#464555] dark:text-slate-400">
              <span>Total Applications</span>
              <BarChart3 className="w-4 h-4 text-[#4f46e5]" />
            </div>
            <p className="text-2xl font-semibold tabular-nums mt-1">{metrics.total_applications}</p>
          </div>
          <div className="glass-card rounded-lg p-4">
            <span className="text-xs text-[#464555] dark:text-slate-400">Disbursed Volume</span>
            <p className="text-2xl font-semibold text-[#059669] dark:text-emerald-400 tabular-nums mt-1">
              {formatINR(metrics.total_disbursed_volume)}
            </p>
          </div>
          <div className="glass-card rounded-lg p-4">
            <span className="text-xs text-[#464555] dark:text-slate-400">Pending Reviews</span>
            <p className="text-2xl font-semibold text-amber-500 tabular-nums mt-1">
              {metrics.pending_reviews}
            </p>
          </div>
          <div className="glass-card rounded-lg p-4">
            <span className="text-xs text-[#464555] dark:text-slate-400">Approval Rate</span>
            <p className="text-2xl font-semibold tabular-nums mt-1">{metrics.approval_rate_pct}%</p>
          </div>
        </div>
      )}

      {msg && (
        <div className="p-3.5 rounded-lg bg-[#e2dfff] dark:bg-indigo-500/15 text-[#3323cc] dark:text-indigo-300 text-sm">
          {msg}
        </div>
      )}

      {/* Raise Query Form */}
      {queryApp && (
        <form onSubmit={handleRaiseQuery} className="glass-card rounded-lg p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold">
              Raise Missing-Info Query for {queryApp.application_id}
            </h2>
            <button
              type="button"
              onClick={() => setQueryApp(null)}
              className="text-xs text-[#464555] dark:text-slate-400 hover:underline cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <input
            type="text"
            required
            value={queryTitle}
            onChange={(e) => setQueryTitle(e.target.value)}
            placeholder="Query Title (e.g. Missing 3-month salary slip)"
            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm"
          />
          <textarea
            required
            rows={2}
            value={queryDetails}
            onChange={(e) => setQueryDetails(e.target.value)}
            placeholder="Explain what document or clarification the applicant needs to provide..."
            className="w-full px-3 py-2 rounded border border-[#c7c4d8] dark:border-white/10 bg-[#f8f9ff] dark:bg-[#090d16] text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded bg-[#4f46e5] text-white text-xs font-semibold cursor-pointer"
          >
            Send Query to Applicant
          </button>
        </form>
      )}

      {/* Document Verification Drawer */}
      {selectedDocsApp && (
        <div className="glass-card rounded-lg p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-semibold">Documents for {selectedDocsApp}</h2>
            <button
              onClick={() => setSelectedDocsApp(null)}
              className="text-xs text-[#464555] dark:text-slate-400 hover:underline cursor-pointer"
            >
              Close
            </button>
          </div>
          {docs.length > 0 ? (
            <div className="space-y-2">
              {docs.map((d) => (
                <div
                  key={d.id}
                  className="p-3 rounded bg-[#eff4ff] dark:bg-[#090d16] border border-[#c7c4d8]/70 dark:border-white/10 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-semibold">{d.document_name}</p>
                    <p className="text-xs text-[#464555] dark:text-slate-400">
                      {d.document_type} · Status: <strong>{d.status}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={`http://localhost:3000/${d.file_url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-[#4f46e5] dark:text-indigo-400 underline"
                    >
                      View File
                    </a>
                    <button
                      onClick={() => verifyDoc(d.id, "verified")}
                      className="px-2.5 py-1 rounded bg-[#059669] text-white text-xs font-semibold cursor-pointer"
                    >
                      Verify
                    </button>
                    <button
                      onClick={() => verifyDoc(d.id, "rejected")}
                      className="px-2.5 py-1 rounded bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#464555] dark:text-slate-400">
              No documents uploaded for this application yet.
            </p>
          )}
        </div>
      )}

      {/* Applications Table */}
      <div className="glass-card rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <p className="p-5 text-sm text-[#464555] dark:text-slate-400">Loading pipeline...</p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#c7c4d8]/70 dark:border-white/10 bg-[#eff4ff] dark:bg-white/[0.02]">
                  <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400">
                    App ID
                  </th>
                  <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400">
                    Applicant &amp; Bank
                  </th>
                  <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400 text-right">
                    Amount
                  </th>
                  <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400">
                    Status
                  </th>
                  <th className="py-2.5 px-4 text-xs font-medium uppercase tracking-wider text-[#464555] dark:text-slate-400 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c7c4d8]/60 dark:divide-white/10">
                {applications.map((app) => (
                  <tr key={app.application_id} className="hover:bg-[#eff4ff]/50 dark:hover:bg-white/[0.03]">
                    <td className="py-3.5 px-4 text-sm font-semibold tabular-nums">
                      {app.application_id}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-sm font-medium">
                        {app.first_name} {app.last_name} · {app.bank_name}
                      </div>
                      <div className="text-xs text-[#464555] dark:text-slate-400">
                        {app.loan_type} · Credit Score: {app.credit_score || "N/A"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-sm font-semibold text-right tabular-nums">
                      {formatINR(app.loan_amount)}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold capitalize">
                      {app.status?.replace("_", " ")}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => loadDocs(app.application_id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#c7c4d8] dark:border-white/15 text-xs font-medium cursor-pointer"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" /> Docs
                      </button>
                      <button
                        onClick={() => setQueryApp(app)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300 text-xs font-semibold cursor-pointer"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" /> Query
                      </button>
                      <button
                        onClick={() => updateStatus(app.application_id, "approved")}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#059669] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => updateStatus(app.application_id, "rejected")}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <AdminBankManager onNotify={showToast} />
    </div>
  );
}

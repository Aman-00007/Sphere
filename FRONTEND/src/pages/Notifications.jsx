import { useEffect, useState } from "react";
import { Bell, MessageSquare, Mail, Info } from "lucide-react";
import api from "../api/axios";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/auth/notifications")
      .then((res) => setNotifications(res.data.notifications || []))
      .catch((err) => console.error("Failed to fetch notifications:", err))
      .finally(() => setLoading(false));
  }, []);

  const typeIcon = (type) => {
    if (type === "sms") return <MessageSquare className="w-4 h-4 text-[#059669] dark:text-emerald-400" />;
    if (type === "email") return <Mail className="w-4 h-4 text-[#4f46e5] dark:text-indigo-400" />;
    return <Info className="w-4 h-4 text-amber-500" />;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2.5">
        <Bell className="w-6 h-6 text-[#4f46e5] dark:text-indigo-400" />
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.015em] text-[#0d1c2e] dark:text-white">
            Notifications &amp; Alerts
          </h1>
          <p className="text-sm text-[#464555] dark:text-slate-400">
            Real-time SMS, Email, and in-app activity logs for your account.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="glass-card rounded-lg p-5 text-sm text-[#464555] dark:text-slate-400">
            Loading notifications...
          </div>
        ) : notifications.length > 0 ? (
          notifications.map((n) => (
            <div
              key={n.id}
              className="glass-card rounded-lg p-4 flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#eff4ff] dark:bg-[#090d16] border border-[#c7c4d8] dark:border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                  {typeIcon(n.type)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-[#0d1c2e] dark:text-white">
                      {n.title}
                    </h2>
                    <span className="px-2 py-0.5 rounded bg-[#eff4ff] dark:bg-white/5 border border-[#c7c4d8]/70 dark:border-white/10 text-[10px] font-semibold uppercase">
                      {n.type}
                    </span>
                    {n.application_id && (
                      <span className="text-xs font-mono text-[#4f46e5] dark:text-indigo-400">
                        {n.application_id}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#464555] dark:text-slate-300 mt-1">{n.message}</p>
                  <p className="text-[11px] text-[#464555] dark:text-slate-500 mt-1.5 tabular-nums">
                    To: {n.recipient} · {new Date(n.sent_at).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="glass-card rounded-lg p-6 text-sm text-[#464555] dark:text-slate-400">
            No notifications yet.
          </div>
        )}
      </div>
    </div>
  );
}

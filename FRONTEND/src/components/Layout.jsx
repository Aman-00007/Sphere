import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Landmark,
  FilePlus2,
  FolderKanban,
  Wallet,
  ShieldCheck,
  Menu,
  Sun,
  Moon,
  LogOut,
  Bell,
  UserCircle2,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/banks", label: "Bank Marketplace", icon: Landmark },
    { to: "/apply", label: "Apply for Loan", icon: FilePlus2 },
    { to: "/applications", label: "My Applications", icon: FolderKanban },
    { to: "/accounts", label: "Linked Accounts", icon: Wallet },
    { to: "/notifications", label: "Notifications", icon: Bell },
    { to: "/profile", label: "Profile & KYC", icon: UserCircle2 },
  ];

  if (user?.role === "admin") {
    navItems.push({ to: "/admin", label: "Admin Portal", icon: ShieldCheck });
  }

  return (
    <div className="min-h-screen flex flex-col relative bg-[#f8f9ff] text-[#0d1c2e] dark:bg-[#090d16] dark:text-slate-100 transition-colors duration-200">
      {/* Subtle Ambient Obsidian Glows (Dark Mode) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 hidden dark:block">
        <div className="absolute -top-40 -left-32 w-96 h-96 rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-emerald-500/10 blur-[120px]" />
      </div>

      {/* Fixed Top Header Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-[#c7c4d8]/70 dark:border-white/10 bg-white/90 dark:bg-[#090d16]/90 backdrop-blur-xl">
        <div className="w-full px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Top-Left: Permanent Sidebar Toggle + Sphere Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label="Toggle Sidebar"
              className="p-2 rounded-lg bg-[#eff4ff] dark:bg-[#111827] border border-[#c7c4d8] dark:border-white/10 text-[#0d1c2e] dark:text-slate-300 hover:border-[#4f46e5] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => setCollapsed((prev) => !prev)}
              className="flex items-center gap-3 cursor-pointer text-left"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#4f46e5] to-[#3525cd] flex items-center justify-center text-white glow-indigo">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <div className="text-base font-semibold tracking-tight leading-none">
                  Sphere
                </div>
                <div className="text-[11px] font-medium text-[#464555] dark:text-slate-400 mt-0.5">
                  Treasury &amp; Lending
                </div>
              </div>
            </button>
          </div>

          {/* Top-Right: Setu Live Pill, Theme Toggle, Bell, Profile */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#82f5c1]/40 dark:bg-emerald-500/10 border border-[#059669]/25">
              <span className="w-2 h-2 rounded-full bg-[#059669] dark:bg-emerald-400 animate-pulse" />
              <span className="text-xs font-medium text-[#00714e] dark:text-emerald-300">
                Setu AA Connected
              </span>
            </div>

            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#eff4ff] dark:bg-[#111827] border border-[#c7c4d8] dark:border-white/10 text-[#0d1c2e] dark:text-slate-300 hover:border-[#4f46e5]/60 transition-colors cursor-pointer"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-medium hidden md:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#4f46e5]" />
                  <span className="text-xs font-medium hidden md:inline">Dark</span>
                </>
              )}
            </button>

            <button
              onClick={() => navigate("/notifications")}
              className="relative p-2 rounded-full bg-[#eff4ff] dark:bg-[#111827] border border-[#c7c4d8] dark:border-white/10 text-[#0d1c2e] dark:text-slate-300 cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400" />
            </button>

            <div className="flex items-center gap-2.5 pl-2 border-l border-[#c7c4d8]/70 dark:border-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4f46e5] to-[#059669] text-white flex items-center justify-center text-xs font-bold">
                {user?.first_name?.[0] || "U"}
                {user?.last_name?.[0] || ""}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold leading-tight">
                  {user?.first_name || "Sphere"} {user?.last_name || "User"}
                </div>
                <div className="text-[11px] text-[#464555] dark:text-slate-400 capitalize">
                  {user?.role || "customer"}
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-[#464555] dark:text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* App Shell: Collapsible Left Rail + Main Content */}
      <div className="relative z-10 flex flex-1 min-h-[calc(100vh-4rem)]">
        <aside
          className={`${
            collapsed ? "w-[72px]" : "w-64"
          } shrink-0 border-r border-[#c7c4d8]/70 dark:border-white/10 bg-white dark:bg-[#090d16]/80 backdrop-blur-xl transition-all duration-200 flex flex-col justify-between py-5 px-3`}
        >
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center ${
                      collapsed ? "justify-center" : ""
                    } gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[#e2dfff]/70 text-[#3525cd] border border-[#4f46e5]/30 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30 font-semibold"
                        : "text-[#464555] dark:text-slate-400 hover:text-[#0d1c2e] dark:hover:text-white hover:bg-[#eff4ff] dark:hover:bg-white/5"
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-[#c7c4d8]/70 dark:border-white/10">
            <div className="px-3 py-2.5 rounded-lg bg-[#eff4ff] dark:bg-white/[0.03] border border-[#c7c4d8]/60 dark:border-white/5 flex items-center justify-center sm:justify-start gap-3">
              <span className="w-2 h-2 rounded-full bg-[#059669] dark:bg-emerald-400 shrink-0" />
              {!collapsed && (
                <span className="text-xs text-[#464555] dark:text-slate-400 truncate">
                  Last synced: Just now
                </span>
              )}
            </div>
          </div>
        </aside>

        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

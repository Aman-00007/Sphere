import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Banks from "./pages/Banks";
import ApplyLoan from "./pages/ApplyLoan";
import MyApplications from "./pages/MyApplications";
import LinkedAccounts from "./pages/LinkedAccounts";
import AdminPortal from "./pages/AdminPortal";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}

function Placeholder({ title }) {
  return (
    <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520]">
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
        Ready to build next!
      </p>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="banks" element={<Banks />} />
              <Route path="apply" element={<ApplyLoan />} />
              <Route path="applications" element={<MyApplications />} />
              <Route path="accounts" element={<LinkedAccounts />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="profile" element={<Profile />} />
              <Route path="admin" element={<AdminPortal />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
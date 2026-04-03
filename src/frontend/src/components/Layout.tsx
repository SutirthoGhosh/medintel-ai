import { useNavigate, useRouter } from "@tanstack/react-router";
import {
  Activity,
  BarChart2,
  LayoutDashboard,
  LogOut,
  Upload,
} from "lucide-react";
import type { ReactNode } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Upload Report", icon: Upload, path: "/upload" },
  { label: "Trends", icon: BarChart2, path: "/trends" },
];

export default function Layout({ children, title }: LayoutProps) {
  const navigate = useNavigate();
  const router = useRouter();
  const { clear } = useInternetIdentity();
  const currentPath = router.state.location.pathname;

  const handleLogout = () => {
    clear();
    void navigate({ to: "/" });
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <aside className="w-60 bg-[#0f172a] flex flex-col flex-shrink-0">
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm leading-tight">
                MedIntel AI
              </p>
              <p className="text-white/50 text-xs">Lab Intelligence</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const active = currentPath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => void navigate({ to: item.path as "/" })}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/60 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden">
        {title && (
          <header className="bg-white border-b border-slate-200 px-6 py-4 flex-shrink-0">
            <h1 className="text-lg font-semibold text-slate-800">{title}</h1>
          </header>
        )}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { Activity, Shield } from "lucide-react";
import { useEffect } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function AuthPage() {
  const { login, identity, isInitializing, isLoggingIn } =
    useInternetIdentity();
  const navigate = useNavigate();
  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  useEffect(() => {
    if (isAuthenticated) void navigate({ to: "/dashboard" });
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e3a5f] to-[#1d4ed8] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
            <Activity className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">MedIntel AI</h1>
          <p className="text-blue-200 mt-1">Lab Report Intelligence System</p>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-slate-900 mb-2">
            Sign In to Your Account
          </h2>
          <p className="text-slate-500 text-sm mb-6">
            MedIntel AI uses Internet Identity - a secure, password-free
            authentication system on the Internet Computer.
          </p>
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-blue-900">
                  Why Internet Identity?
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  No passwords to remember. No email required. Your identity is
                  secured by cryptography, not a password database.
                </p>
              </div>
            </div>
          </div>
          <Button
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold h-11"
            onClick={() => login()}
            disabled={isInitializing || isLoggingIn}
          >
            {isInitializing
              ? "Initializing..."
              : isLoggingIn
                ? "Opening Internet Identity..."
                : "Connect with Internet Identity"}
          </Button>
          <p className="text-center text-xs text-slate-400 mt-4">
            New users will be guided to create an Internet Identity anchor on
            first sign-in.
          </p>
        </div>
        <p className="text-center text-xs text-blue-200/60 mt-6">
          This tool does not provide medical diagnosis. For informational use
          only.
        </p>
      </div>
    </div>
  );
}

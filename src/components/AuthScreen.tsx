import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  KeyRound,
  Mail,
  AlertCircle,
  CheckCircle,
  ShieldCheck
} from "lucide-react";

export default function AuthScreen() {
  const { registerUser, loginUser, loginWithGoogle, isFirebaseCloud } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email || !password) {
      setError("Please fill out all required fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      setError("Entered passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await registerUser(email, password);
        setSuccess("Account created successfully.");
      } else {
        await loginUser(email, password);
        setSuccess("Signed in successfully.");
      }
    } catch (err: any) {
      setError(err?.message || "Authentication failed. Please verify your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 select-none"
      id="auth-screen-container"
    >
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold font-display tracking-tight text-[#0F172A]">
            EMPulse<span className="text-[#3B82F6]">AI</span>
          </h1>
          <p className="text-sm text-[#475569] mt-2 max-w-xs mx-auto leading-relaxed">
            Employee sentiment intelligence and thematic feedback analytics
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 shadow-sm">
          {/* Segmented Mode Toggle */}
          <div className="grid grid-cols-2 bg-[#F1F5F9] p-1 rounded-xl border border-[#E2E8F0] mb-6 gap-1">
            <button
              id="toggle-signin-tab"
              type="button"
              onClick={() => {
                setIsSignUp(false);
                setError("");
              }}
              className={`text-sm font-medium py-2 rounded-lg transition-all cursor-pointer ${
                !isSignUp
                  ? "bg-white text-[#0F172A] shadow-2xs font-semibold"
                  : "text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              Sign In
            </button>
            <button
              id="toggle-signup-tab"
              type="button"
              onClick={() => {
                setIsSignUp(true);
                setError("");
              }}
              className={`text-sm font-medium py-2 rounded-lg transition-all cursor-pointer ${
                isSignUp
                  ? "bg-white text-[#0F172A] shadow-2xs font-semibold"
                  : "text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="auth-email-input"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Work Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-[#94A3B8]" />
                <input
                  id="auth-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#3B82F6] focus:bg-white focus:ring-2 focus:ring-[#3B82F6]/15 rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password-input"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3 w-4 h-4 text-[#94A3B8]" />
                <input
                  id="auth-password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#3B82F6] focus:bg-white focus:ring-2 focus:ring-[#3B82F6]/15 rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none transition-all"
                  required
                />
              </div>
            </div>

            {isSignUp && (
              <div>
                <label
                  htmlFor="auth-confirm-password-input"
                  className="block text-sm font-medium text-[#0F172A] mb-1.5"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-3 w-4 h-4 text-[#94A3B8]" />
                  <input
                    id="auth-confirm-password-input"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#3B82F6] focus:bg-white focus:ring-2 focus:ring-[#3B82F6]/15 rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder-[#94A3B8] outline-none transition-all"
                    required
                  />
                </div>
              </div>
            )}

            {error && (
              <div
                className="flex items-start gap-2.5 bg-[#FEF2F2] border border-[#FCA5A5] p-3 rounded-lg text-xs text-[#DC2626]"
                id="auth-error-msg"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                className="flex items-start gap-2.5 bg-[#ECFDF5] border border-[#A7F3D0] p-3 rounded-lg text-xs text-[#059669]"
                id="auth-success-msg"
              >
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-medium text-sm py-2.5 px-4 rounded-lg shadow-2xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? "Signing in..." : isSignUp ? "Create Account" : "Sign In"}
            </button>

            {/* Divider */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-[#E2E8F0]" />
              <span className="shrink-0 mx-3 text-xs text-[#64748B]">or continue with</span>
              <div className="flex-grow border-t border-[#E2E8F0]" />
            </div>

            {/* Google Sign-In */}
            <button
              id="google-signin-btn"
              type="button"
              onClick={async () => {
                setError("");
                setSuccess("");
                setLoading(true);
                try {
                  await loginWithGoogle();
                  setSuccess("Signed in with Google.");
                } catch (err: any) {
                  setError(err?.message || "Google authentication failed.");
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="w-full bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-medium text-sm py-2.5 px-4 rounded-lg border border-[#E2E8F0] hover:border-[#CBD5E1] flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.91h6.63c-.29 1.53-1.14 2.82-2.4 3.68v3.05h3.89c2.28-2.1 3.62-5.19 3.62-8.57z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.89-3.05c-1.08.72-2.48 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.15C3.27 21.35 7.35 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.24A7.16 7.16 0 0 1 4.88 12c0-.79.13-1.57.39-2.29V6.56H1.29A11.94 11.94 0 0 0 0 12c0 2.07.53 4.03 1.48 5.75l3.79-3.51z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.96 1.19 15.24 0 12 0 7.35 0 3.27 2.65 1.29 6.56l3.98 3.09c.95-2.85 3.6-4.9 6.73-4.9z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </form>

          {/* Storage Info Footer */}
          <div className="mt-6 border-t border-[#F1F5F9] pt-4 text-center">
            {isFirebaseCloud ? (
              <div className="flex items-center justify-center gap-1.5 text-xs text-[#059669] font-medium">
                <ShieldCheck className="w-4 h-4" />
                <span>Cloud workspace sync enabled</span>
              </div>
            ) : (
              <p className="text-xs text-[#64748B] leading-relaxed">
                Local workspace mode: uploaded datasets are stored privately in your browser.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

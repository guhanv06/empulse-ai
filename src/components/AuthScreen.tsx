import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { 
  KeyRound, 
  Mail, 
  UserPlus, 
  LogIn, 
  AlertCircle, 
  CheckCircle,
  ShieldCheck,
  Zap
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
        setSuccess("Account successfully created!");
      } else {
        await loginUser(email, password);
        setSuccess("Successfully authenticated!");
      }
    } catch (err: any) {
      setError(err?.message || "Authentication failed. Please verify credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 relative overflow-hidden select-none" id="auth-screen-container">
      {/* Decorative ambient bubbles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-blue-500/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md z-10">
        {/* Brand header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold font-display tracking-tight text-[#0F172A] flex items-center gap-1 justify-center">
            EMPulse<span className="text-[#3B82F6]">AI</span>
          </h1>
          <p className="text-xs text-[#475569] mt-2 font-sans max-w-xs mx-auto leading-relaxed">
            HIPAA-Compliant HR Sentiment discovery & thematic analysis engine
          </p>
        </div>

        {/* Auth form box */}
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-3xl p-8 shadow-md relative">
          <div className="flex bg-[#F8FAFC] p-1.5 rounded-2xl border border-[#E2E8F0] mb-6">
            <button
              id="toggle-signin-tab"
              onClick={() => {
                setIsSignUp(false);
                setError("");
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-bold font-display py-2.5 rounded-xl transition-all duration-155 cursor-pointer ${
                !isSignUp 
                  ? "bg-[#3B82F6] text-white shadow-xs font-bold" 
                  : "text-[#475569] hover:bg-white hover:text-[#0F172A]"
              }`}
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
            <button
              id="toggle-signup-tab"
              onClick={() => {
                setIsSignUp(true);
                setError("");
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-bold font-display py-2.5 rounded-xl transition-all duration-155 cursor-pointer ${
                isSignUp 
                  ? "bg-[#3B82F6] text-white shadow-xs font-bold" 
                  : "text-[#475569] hover:bg-white hover:text-[#0F172A]"
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold font-display uppercase tracking-wider text-[#475569] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-[#94A3B8]" />
                <input
                  id="auth-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#3B82F6] rounded-xl py-3 pl-10 pr-4 text-xs font-sans text-[#0F172A] placeholder-[#94A3B8] outline-none transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold font-display uppercase tracking-wider text-[#475569] mb-1.5">
                Security Password
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3.5 w-4 h-4 text-[#94A3B8]" />
                <input
                  id="auth-password-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#3B82F6] rounded-xl py-3 pl-10 pr-4 text-xs font-sans text-[#0F172A] placeholder-[#94A3B8] outline-none transition-all"
                  required
                />
              </div>
            </div>

            {isSignUp && (
              <div>
                <label className="block text-[10px] font-bold font-display uppercase tracking-wider text-[#475569] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-3.5 w-4 h-4 text-[#94A3B8]" />
                  <input
                    id="auth-confirm-password-input"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#3B82F6] rounded-xl py-3 pl-10 pr-4 text-xs font-sans text-[#0F172A] placeholder-[#94A3B8] outline-none transition-all"
                    required
                  />
                </div>
              </div>
            )}

            {/* Error & Success prompts */}
            {error && (
              <div className="flex items-start gap-2 bg-[#FEF2F2] border border-[#FCA5A5] p-3 rounded-xl text-xs text-[#DC2626]" id="auth-error-msg">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2 bg-[#ECFDF5] border border-[#A7F3D0] p-3 rounded-xl text-xs text-[#059669]" id="auth-success-msg">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold font-display text-xs py-3.5 rounded-xl shadow-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span>Executing authentication...</span>
              ) : isSignUp ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  Create Free Account
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In to Workspace
                </>
              )}
            </button>

            {/* OR separator */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-[#E2E8F0]"></div>
              <span className="flex-shrink mx-4 text-[10px] text-[#94A3B8] font-bold font-display uppercase tracking-wider">or sign in with</span>
              <div className="flex-grow border-t border-[#E2E8F0]"></div>
            </div>

            {/* Google Sign-In button */}
            <button
              id="google-signin-btn"
              type="button"
              onClick={async () => {
                setError("");
                setSuccess("");
                setLoading(true);
                try {
                  await loginWithGoogle();
                  setSuccess("Successfully authenticated via Google!");
                } catch (err: any) {
                  setError(err?.message || "Google Authentication failed.");
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="w-full bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-bold font-display text-xs py-3.5 rounded-xl border border-[#E2E8F0] shadow-xs uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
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
              <span>Instant Google Sign-In</span>
            </button>
          </form>

          {/* Sandbox Indicator banner */}
          <div className="mt-6 border-t border-[#F1F5F9] pt-5 text-center">
            {isFirebaseCloud ? (
              <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#059669] font-semibold font-display">
                <ShieldCheck className="w-4 h-4" />
                <span>ACTIVE CLOUD ENCRYPTION SECURED</span>
              </div>
            ) : (
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 text-left">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#D97706] mb-1 font-display">
                  <Zap className="w-4 h-4" />
                  <span>WORKSPACE SANDBOX ACTIVE</span>
                </div>
                <p className="text-[10px] text-[#475569] leading-relaxed">
                  Your uploaded datasets are secured and strictly isolated inside your own client local storage container.
                </p>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-[10px] text-[#94A3B8] mt-6 font-mono">
          EMPulseAI Dashboard • Version 1.2.0 (TLS Encrypted)
        </p>
      </div>
    </div>
  );
}

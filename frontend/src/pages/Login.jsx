import { Mail, Lock, Chrome, User, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useState } from "react";
import { loginUser, signupUser } from "../services/authService";

function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginUser({
        email: loginEmail,
        password: loginPassword,
      });

      localStorage.removeItem("finpulse_demo_session");
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user || {}));
      onLogin?.();
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signupUser({
        full_name: signupName,
        email: signupEmail,
        password: signupPassword,
      });

      const data = await loginUser({
        email: signupEmail,
        password: signupPassword,
      });

      localStorage.removeItem("finpulse_demo_session");
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user || {}));
      onLogin?.();
    } catch (err) {
      setError(err.message || "Unable to create account.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    setError(
      "Google sign-in is not connected yet. Please use email login/signup for now."
    );
  };

  const inputBase =
    "w-full h-16 rounded-2xl border border-white/10 bg-white/[0.04] text-white text-[16px] placeholder:text-slate-500 outline-none transition box-border pl-14 pr-12 focus:border-[#3b82f6] focus:bg-white/[0.06] focus:shadow-[0_0_0_4px_rgba(59,130,246,0.14)]";

  const panelTitle =
    mode === "login" ? "Welcome Back" : "Create Your Account";

  const panelSubtitle =
    mode === "login"
      ? "Access your FirePulse intelligence dashboard."
      : "Start building smarter portfolios with FirePulse.";

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#060b14] text-white font-[Inter]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.18),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(245,158,11,0.16),transparent_30%),linear-gradient(180deg,#060b14_0%,#09111f_100%)]" />
      <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:44px_44px]" />
      <div className="absolute top-[-120px] left-[-100px] h-[320px] w-[320px] rounded-full bg-[#3b82f6]/20 blur-3xl" />
      <div className="absolute bottom-[-120px] right-[-100px] h-[320px] w-[320px] rounded-full bg-[#f59e0b]/20 blur-3xl" />

      <div className="relative z-10 min-h-screen px-4 py-6 lg:px-8 lg:py-8">
        <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-[1480px] overflow-hidden rounded-[34px] border border-white/10 bg-white/[0.04] shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl lg:grid-cols-[1.08fr_0.92fr]">
          <div className="relative hidden overflow-hidden lg:flex">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.24),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(245,158,11,0.22),transparent_30%),linear-gradient(180deg,rgba(9,17,31,0.92)_0%,rgba(7,13,24,0.98)_100%)]" />
            <div className="absolute -left-16 top-20 h-64 w-64 rounded-full bg-[#3b82f6]/20 blur-3xl" />
            <div className="absolute bottom-16 right-[-40px] h-64 w-64 rounded-full bg-[#f59e0b]/20 blur-3xl" />

            <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
              <div>
                <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium text-slate-200">
                  <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f59e0b] to-[#3b82f6] text-[18px] shadow-[0_10px_24px_rgba(59,130,246,0.22)]">
                    🔥
                  </span>
                  FinPulse Authentication
                </div>

                <h1 className="max-w-[680px] text-[44px] font-black leading-[1.02] tracking-[-0.04em] xl:text-[58px]">
                  Trade Smarter with{" "}
                  <span className="bg-gradient-to-r from-[#f59e0b] via-[#fbbf24] to-[#60a5fa] bg-clip-text text-transparent">
                    FinPulse
                  </span>
                </h1>

                <p className="mt-6 max-w-[620px] text-[17px] leading-8 text-slate-300 xl:text-[18px]">
                  Your AI-powered stock intelligence engine for portfolio
                  research, risk analysis, smart comparisons, and premium
                  decision support across every position.
                </p>

                <div className="mt-10 grid max-w-[620px] grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-[22px] border border-white/10 bg-white/[0.05] p-5 backdrop-blur-md">
                    <div className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                      Live
                    </div>
                    <div className="text-[24px] font-bold text-white">Portfolio AI</div>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      Track risk, diversification, and performance in real time.
                    </p>
                  </div>

                  <div className="rounded-[22px] border border-white/10 bg-white/[0.05] p-5 backdrop-blur-md">
                    <div className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                      Smart
                    </div>
                    <div className="text-[24px] font-bold text-white">Compare</div>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      Detect strength, weakness, and conviction faster.
                    </p>
                  </div>

                  <div className="rounded-[22px] border border-white/10 bg-white/[0.05] p-5 backdrop-blur-md">
                    <div className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-slate-400">
                      Pro
                    </div>
                    <div className="text-[24px] font-bold text-white">Rebalance</div>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      Turn analysis into cleaner allocation decisions.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.24)]">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                        Market Intelligence
                      </p>
                      <h3 className="mt-2 text-2xl font-bold text-white">
                        Premium research workflow
                      </h3>
                    </div>
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                      Live Engine
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-2xl border border-white/8 bg-[#0b1322]/80 p-4">
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="text-slate-400">Signal Quality</span>
                        <span className="font-semibold text-[#60a5fa]">87%</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-white/8">
                        <div className="h-full w-[87%] rounded-full bg-gradient-to-r from-[#3b82f6] to-[#60a5fa]" />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/8 bg-[#0b1322]/80 p-4">
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="text-slate-400">Rebalance Readiness</span>
                        <span className="font-semibold text-[#f59e0b]">73%</span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-white/8">
                        <div className="h-full w-[73%] rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fb923c]" />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-2xl border border-white/8 bg-[#0b1322]/80 px-4 py-3 text-sm text-slate-300">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
                      Real-time portfolio intelligence, risk insights, and AI-driven analysis.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative flex items-center justify-center px-4 py-8 sm:px-8 lg:px-10 xl:px-14">
            <div className="w-full max-w-[520px]">
              <div className="mb-8 flex items-center gap-3 lg:hidden">
                <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-gradient-to-br from-[#f59e0b] to-[#3b82f6] text-[28px] shadow-[0_16px_34px_rgba(59,130,246,0.2)]">
                  🔥
                </div>
                <div>
                  <h1 className="text-[28px] font-black tracking-[-0.03em] text-white">
                    FinPulse
                  </h1>
                  <p className="text-sm text-slate-400">
                    AI-powered stock intelligence
                  </p>
                </div>
              </div>

              <div className="rounded-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(12,19,33,0.88),rgba(9,14,25,0.96))] p-6 shadow-[0_22px_60px_rgba(0,0,0,0.32)] backdrop-blur-xl sm:p-8 lg:p-10">
                <div className="mb-8">
                  <div className="mb-4 inline-flex rounded-full border border-white/10 bg-white/[0.04] p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setMode("login");
                      }}
                      className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                        mode === "login"
                          ? "bg-gradient-to-r from-[#f59e0b] to-[#3b82f6] text-white shadow-[0_10px_24px_rgba(59,130,246,0.24)]"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setMode("signup");
                      }}
                      className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                        mode === "signup"
                          ? "bg-gradient-to-r from-[#f59e0b] to-[#3b82f6] text-white shadow-[0_10px_24px_rgba(59,130,246,0.24)]"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>

                  <h2 className="text-[32px] font-bold tracking-[-0.03em] text-white">
                    {panelTitle}
                  </h2>
                  <p className="mt-3 text-[15px] leading-7 text-slate-400">
                    Access your FinPulse intelligence dashboard.
                  </p>
                </div>

                {error ? (
                  <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {error}
                  </div>
                ) : null}

                {mode === "login" ? (
                  <>
                    <form onSubmit={handleLoginSubmit} className="flex flex-col gap-5">
                      <div className="flex flex-col gap-[10px]">
                        <label className="text-[14px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                          Email Address
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-slate-500" />
                          <input
                            type="email"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            placeholder="Enter your email"
                            className={inputBase}
                            required
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-[10px]">
                        <label className="text-[14px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                          Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-slate-500" />
                          <input
                            type={showLoginPassword ? "text" : "password"}
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            placeholder="Enter your password"
                            className={inputBase}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowLoginPassword((prev) => !prev)}
                            className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-slate-200"
                          >
                            {showLoginPassword ? (
                              <EyeOff className="h-[18px] w-[18px]" />
                            ) : (
                              <Eye className="h-[18px] w-[18px]" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-1">
                        <label className="flex cursor-pointer items-center gap-3 text-slate-400">
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-white/10 bg-[#0b1220] accent-[#f59e0b]"
                          />
                          <span className="text-[14px] leading-none">Remember me</span>
                        </label>

                        <button
                          type="button"
                          className="text-[14px] font-semibold text-[#60a5fa] hover:text-[#93c5fd]"
                        >
                          Forgot password?
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="mt-2 flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#f59e0b] via-[#fb923c] to-[#3b82f6] text-[17px] font-semibold text-white transition shadow-[0_14px_30px_rgba(59,130,246,0.24)] hover:translate-y-[-1px] disabled:opacity-70"
                      >
                        {loading ? (
                          <>
                            <div className="h-5 w-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                            Signing In...
                          </>
                        ) : (
                          <>
                            Sign In
                            <ArrowRight className="h-5 w-5" />
                          </>
                        )}
                      </button>
                    </form>

                    <div className="relative my-7">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/10" />
                      </div>
                      <div className="relative flex justify-center">
                        <span className="bg-[#0d1524] px-4 text-[13px] text-slate-400">
                          Or continue with
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      className="flex h-16 w-full items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white text-[16px] font-medium text-[#111827] transition hover:bg-slate-100"
                    >
                      <Chrome className="h-5 w-5" />
                      Continue with Google
                    </button>

                    <p className="mt-8 text-center text-[15px] text-slate-400">
                      Don&apos;t have an account?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setError("");
                          setMode("signup");
                        }}
                        className="font-semibold text-[#f59e0b] hover:text-[#fbbf24]"
                      >
                        Sign Up
                      </button>
                    </p>
                  </>
                ) : (
                  <>
                    <form onSubmit={handleSignupSubmit} className="flex flex-col gap-5">
                      <div className="flex flex-col gap-[10px]">
                        <label className="text-[14px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                          Full Name
                        </label>
                        <div className="relative">
                          <User className="absolute left-5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-slate-500" />
                          <input
                            type="text"
                            value={signupName}
                            onChange={(e) => setSignupName(e.target.value)}
                            placeholder="Enter your full name"
                            className={inputBase}
                            required
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-[10px]">
                        <label className="text-[14px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                          Email Address
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-slate-500" />
                          <input
                            type="email"
                            value={signupEmail}
                            onChange={(e) => setSignupEmail(e.target.value)}
                            placeholder="Enter your email"
                            className={inputBase}
                            required
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-[10px]">
                        <label className="text-[14px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                          Password
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-slate-500" />
                          <input
                            type={showSignupPassword ? "text" : "password"}
                            value={signupPassword}
                            onChange={(e) => setSignupPassword(e.target.value)}
                            placeholder="Create a password"
                            className={inputBase}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowSignupPassword((prev) => !prev)}
                            className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-slate-200"
                          >
                            {showSignupPassword ? (
                              <EyeOff className="h-[18px] w-[18px]" />
                            ) : (
                              <Eye className="h-[18px] w-[18px]" />
                            )}
                          </button>
                        </div>
                        <p className="text-[12px] text-slate-500">
                          Must be at least 8 characters
                        </p>
                      </div>

                      <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-6 text-slate-400">
                        <input
                          type="checkbox"
                          checked={agree}
                          onChange={(e) => setAgree(e.target.checked)}
                          className="mt-1 h-4 w-4 rounded border-white/10 bg-[#0b1220] accent-[#f59e0b]"
                          required
                        />
                        <span>
                          I agree to the{" "}
                          <button
                            type="button"
                            className="font-medium text-[#60a5fa] hover:text-[#93c5fd]"
                          >
                            Terms of Service
                          </button>{" "}
                          and{" "}
                          <button
                            type="button"
                            className="font-medium text-[#60a5fa] hover:text-[#93c5fd]"
                          >
                            Privacy Policy
                          </button>
                        </span>
                      </label>

                      <button
                        type="submit"
                        disabled={loading}
                        className="mt-2 flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#f59e0b] via-[#fb923c] to-[#3b82f6] text-[17px] font-semibold text-white transition shadow-[0_14px_30px_rgba(59,130,246,0.24)] hover:translate-y-[-1px] disabled:opacity-70"
                      >
                        {loading ? (
                          <>
                            <div className="h-5 w-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                            Creating Account...
                          </>
                        ) : (
                          <>
                            Create Account
                            <ArrowRight className="h-5 w-5" />
                          </>
                        )}
                      </button>
                    </form>

                    <div className="relative my-7">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/10" />
                      </div>
                      <div className="relative flex justify-center">
                        <span className="bg-[#0d1524] px-4 text-[13px] text-slate-400">
                          Or sign up with
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      className="flex h-16 w-full items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white text-[16px] font-medium text-[#111827] transition hover:bg-slate-100"
                    >
                      <Chrome className="h-5 w-5" />
                      Continue with Google
                    </button>

                    <p className="mt-8 text-center text-[15px] text-slate-400">
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setError("");
                          setMode("login");
                        }}
                        className="font-semibold text-[#f59e0b] hover:text-[#fbbf24]"
                      >
                        Sign In
                      </button>
                    </p>
                  </>
                )}
              </div>

              <p className="mt-6 text-center text-[12px] leading-6 text-slate-500">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
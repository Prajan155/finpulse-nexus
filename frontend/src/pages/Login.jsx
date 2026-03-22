import { Mail, Lock, Chrome, User, Eye, EyeOff } from "lucide-react";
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

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));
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

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onLogin?.();
    } catch (err) {
      setError(err.message || "Unable to create account.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    onLogin?.();
  };

  const inputBase =
    "w-full h-16 rounded-2xl border border-[#334155] bg-[#0F1419] text-white text-[16.5px] placeholder:text-[#6B7280] outline-none transition box-border pl-14 pr-12 focus:border-[#00D4AA] focus:shadow-[0_0_0_3px_rgba(0,212,170,0.10)]";

  return (
    <div className="min-h-screen bg-[#0F1419] flex items-center justify-center px-4 py-12 font-[Inter]">
      <div className="w-full max-w-[460px]">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-[76px] h-[76px] rounded-[24px] bg-gradient-to-br from-[#00D4AA] to-[#00A085] flex items-center justify-center shadow-[0_14px_36px_rgba(0,212,170,0.22)] mb-5">
            <span className="text-[38px] leading-none">🔥</span>
          </div>

          <h1 className="text-[36px] font-bold text-white leading-none tracking-[-0.02em]">
            {mode === "login" ? "FinPulse Nexus" : "Join FinPulse Nexus"}
          </h1>

          <p className="mt-3 text-[15px] text-[#9CA3AF]">
            {mode === "login"
              ? "Advanced Stock Research Platform"
              : "Start your professional stock research journey"}
          </p>
        </div>

        <div className="bg-[#1A1F2E] border border-[#2B3342] rounded-[28px] px-10 py-12 shadow-[0_24px_60px_rgba(0,0,0,0.34)]">
          {mode === "login" ? (
            <>
              <div className="mb-10">
                <h2 className="text-[28px] font-semibold text-white tracking-[-0.01em]">
                  Welcome Back
                </h2>
              </div>

              {error ? (
                <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              ) : null}

              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-6 mt-4">
                <div className="flex flex-col gap-[10px]">
                  <label className="text-[15.5px] font-medium text-[#D1D5DB] tracking-[0.01em] leading-none">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#6B7280]" />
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
                  <label className="text-[15.5px] font-medium text-[#D1D5DB] tracking-[0.01em] leading-none">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#6B7280]" />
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
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-[#6B7280] transition hover:text-[#D1D5DB]"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="w-[18px] h-[18px]" />
                      ) : (
                        <Eye className="w-[18px] h-[18px]" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <label className="flex items-center gap-3 text-[#9CA3AF] cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded border-[#4B5563] bg-[#0F1419] accent-[#00D4AA]"
                    />
                    <span className="text-[15px] leading-none">Remember me</span>
                  </label>

                  <button
                    type="button"
                    className="text-[15px] font-medium text-[#00D4AA] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 mb-2 w-full h-16 rounded-2xl bg-gradient-to-r from-[#00D4AA] to-[#00A085] text-[#0F1419] text-[17px] font-semibold flex items-center justify-center gap-3 transition shadow-[0_10px_24px_rgba(0,212,170,0.22)] disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-[#0F1419] border-t-transparent rounded-full animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>

              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#374151]" />
                </div>
                <div className="relative flex justify-center">
                  <span className="px-4 bg-[#1A1F2E] text-[14px] text-[#9CA3AF]">
                    Or continue with
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full h-16 rounded-2xl bg-white hover:bg-gray-100 text-[#111827] text-[16px] font-medium flex items-center justify-center gap-3 transition"
              >
                <Chrome className="w-5 h-5" />
                Continue with Google
              </button>

              <p className="text-center text-[15px] text-[#9CA3AF] mt-10">
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMode("signup");
                  }}
                  className="text-[#00D4AA] font-semibold hover:underline"
                >
                  Sign Up
                </button>
              </p>
            </>
          ) : (
            <>
              <div className="mb-10">
                <h2 className="text-[28px] font-semibold text-white tracking-[-0.01em]">
                  Create Account
                </h2>
              </div>

              {error ? (
                <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              ) : null}

              <form onSubmit={handleSignupSubmit} className="flex flex-col gap-6">
                <div className="flex flex-col gap-[10px]">
                  <label className="text-[15.5px] font-medium text-[#D1D5DB] tracking-[0.01em] leading-none">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#6B7280]" />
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
                  <label className="text-[15.5px] font-medium text-[#D1D5DB] tracking-[0.01em] leading-none">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#6B7280]" />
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
                  <label className="text-[15.5px] font-medium text-[#D1D5DB] tracking-[0.01em] leading-none">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#6B7280]" />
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
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-[#6B7280] transition hover:text-[#D1D5DB]"
                    >
                      {showSignupPassword ? (
                        <EyeOff className="w-[18px] h-[18px]" />
                      ) : (
                        <Eye className="w-[18px] h-[18px]" />
                      )}
                    </button>
                  </div>
                  <p className="text-[12px] text-[#6B7280]">
                    Must be at least 8 characters
                  </p>
                </div>

                <label className="flex items-start gap-3 text-[14px] text-[#9CA3AF] leading-6 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded border-[#4B5563] bg-[#0F1419] accent-[#00D4AA]"
                    required
                  />
                  <span>
                    I agree to the{" "}
                    <button
                      type="button"
                      className="text-[#00D4AA] font-medium hover:underline"
                    >
                      Terms of Service
                    </button>{" "}
                    and{" "}
                    <button
                      type="button"
                      className="text-[#00D4AA] font-medium hover:underline"
                    >
                      Privacy Policy
                    </button>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 mb-2 w-full h-16 rounded-2xl bg-gradient-to-r from-[#00D4AA] to-[#00A085] hover:from-[#00B894] hover:to-[#008F72] text-[#0F1419] text-[17px] font-semibold flex items-center justify-center gap-3 transition shadow-[0_10px_24px_rgba(0,212,170,0.22)] disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-[#0F1419] border-t-transparent rounded-full animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </button>
              </form>

              <div className="relative my-8">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#374151]" />
                </div>
                <div className="relative flex justify-center">
                  <span className="px-4 bg-[#1A1F2E] text-[14px] text-[#9CA3AF]">
                    Or sign up with
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full h-16 rounded-2xl bg-white hover:bg-gray-100 text-[#111827] text-[16px] font-medium flex items-center justify-center gap-3 transition"
              >
                <Chrome className="w-5 h-5" />
                Continue with Google
              </button>

              <p className="text-center text-[15px] text-[#9CA3AF] mt-10">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMode("login");
                  }}
                  className="text-[#00D4AA] font-semibold hover:underline"
                >
                  Sign In
                </button>
              </p>
            </>
          )}
        </div>

        <p className="text-center text-[12px] text-[#6B7280] mt-7 leading-6">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}

export default Login;
import React from "react";
import { Droplets, Shield, Cloud, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import type { AuthMeResponse } from "../../types/auth";

type WelcomeScreenProps = {
  auth: AuthMeResponse | null;
  authError: string | null;
  onDismissError: () => void;
  onContinueSetup: () => void;
  onOpenDashboard: () => void;
};

export default function WelcomeScreen({
  auth,
  authError,
  onDismissError,
  onContinueSetup,
  onOpenDashboard,
}: WelcomeScreenProps) {
  const configured = auth?.googleConfigured ?? false;
  const signedIn = auth?.authenticated ?? false;
  const loading = auth === null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-blue-50/40 flex flex-col">
      <header className="border-b border-slate-100/80 bg-white/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3">
          <div className="w-11 h-11 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <Droplets size={26} fill="white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">PoolWatch AI</h1>
            <p className="text-xs text-slate-500 font-medium">Pool monitoring & analytics</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6 py-12">
        <div className="w-full max-w-lg space-y-8">
          <div className="text-center space-y-3">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Sign in to get started
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-md mx-auto">
              Use your Google account to sync monitoring history to your private{" "}
              <span className="font-semibold text-slate-800">Drive App Data</span> folder and unlock
              aggregated analytics across cameras.
            </p>
          </div>

          {authError && (
            <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 flex gap-3 text-sm text-red-900">
              <AlertCircle className="shrink-0 mt-0.5" size={18} />
              <div className="flex-1">
                <p className="font-bold">Sign-in issue</p>
                <p className="text-red-800/90 mt-0.5">{authError}</p>
              </div>
              <button
                type="button"
                onClick={onDismissError}
                className="text-xs font-bold text-red-700 underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 p-8 space-y-6">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-10 gap-4 text-slate-500">
                <Loader2 className="animate-spin text-blue-600" size={40} />
                <p className="text-sm font-medium">Checking sign-in status…</p>
              </div>
            ) : signedIn ? (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  {auth?.user?.picture ? (
                    <img
                      src={auth.user.picture}
                      alt=""
                      className="w-14 h-14 rounded-2xl border border-slate-100 shadow-sm"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 font-black text-lg">
                      {(auth.user?.name || auth.user?.email || "?").slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Signed in</p>
                    <p className="font-bold text-slate-900 truncate">{auth.user?.name || "Google user"}</p>
                    <p className="text-sm text-slate-500 truncate">{auth.user?.email}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Drive App Data is enabled for this browser session. Open the dashboard to view live feeds,
                  monitoring logs, and analytics.
                </p>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="w-full py-4 rounded-2xl bg-blue-600 text-white font-bold text-base hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
                >
                  Open dashboard
                  <ArrowRight size={20} />
                </button>
                <button
                  type="button"
                  onClick={onContinueSetup}
                  className="w-full py-3 rounded-2xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
                >
                  Add or configure cameras
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-3 text-sm text-slate-600">
                  <div className="flex gap-3 items-start">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                      <Shield className="text-blue-600" size={18} />
                    </div>
                    <p>
                      <span className="font-semibold text-slate-800">Secure OAuth.</span> PoolWatch never sees your
                      Google password. You can revoke access anytime in your Google account.
                    </p>
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                      <Cloud className="text-indigo-600" size={18} />
                    </div>
                    <p>
                      <span className="font-semibold text-slate-800">Hidden App Data.</span> Synced files stay in
                      Google&apos;s app-specific area—not shared like normal Drive files.
                    </p>
                  </div>
                </div>

                {configured ? (
                  <a
                    href="/api/auth/google"
                    className="flex w-full items-center justify-center gap-3 py-4 rounded-2xl bg-slate-900 text-white font-bold text-base hover:bg-slate-800 transition-colors shadow-lg"
                  >
                    <svg className="w-6 h-6" viewBox="0 0 48 48" aria-hidden>
                      <path
                        fill="#FFC107"
                        d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
                      />
                      <path
                        fill="#FF3D00"
                        d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
                      />
                      <path
                        fill="#4CAF50"
                        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
                      />
                      <path
                        fill="#1976D2"
                        d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
                      />
                    </svg>
                    Continue with Google
                  </a>
                ) : (
                  <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-4 text-sm text-amber-950">
                    <p className="font-bold">Google sign-in is not configured</p>
                    <p className="mt-2 text-amber-900/90 leading-relaxed">
                      Add <code className="text-xs bg-amber-100/80 px-1 rounded">GOOGLE_CLIENT_ID</code> and{" "}
                      <code className="text-xs bg-amber-100/80 px-1 rounded">GOOGLE_CLIENT_SECRET</code> to your server
                      <code className="text-xs bg-amber-100/80 px-1 rounded">.env</code>, then restart{" "}
                      <code className="text-xs bg-amber-100/80 px-1 rounded">npm run dev</code>.
                    </p>
                  </div>
                )}

                <div className="relative">
                  <div className="absolute inset-0 flex items-center" aria-hidden>
                    <div className="w-full border-t border-slate-100" />
                  </div>
                  <div className="relative flex justify-center text-xs font-bold uppercase tracking-wider">
                    <span className="bg-white px-3 text-slate-400">or skip for now</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onContinueSetup}
                  className="w-full py-3.5 rounded-2xl border-2 border-slate-200 text-slate-800 font-bold text-sm hover:border-blue-200 hover:bg-blue-50/50 transition-all flex items-center justify-center gap-2"
                >
                  Continue without Google
                  <ArrowRight size={18} />
                </button>
                <p className="text-center text-xs text-slate-500">
                  You can sign in later from the dashboard sidebar. Monitoring still runs locally without Google.
                </p>
              </div>
            )}
          </div>

          <p className="text-center text-xs text-slate-400">
            By continuing with Google you agree to Google&apos;s terms and the scopes shown on the consent screen.
          </p>
        </div>
      </main>
    </div>
  );
}

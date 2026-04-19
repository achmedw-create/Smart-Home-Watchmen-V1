import React, { useState, useEffect, useCallback, useRef } from 'react';
import WelcomeScreen from './components/auth/WelcomeScreen';
import WizardNavigator from './components/onboarding/WizardNavigator';
import DashboardLayout from './components/dashboard/DashboardLayout';
import Overview from './components/dashboard/Overview';
import AlertsPage from './components/dashboard/AlertsPage';
import CamerasPage from './components/dashboard/CamerasPage';
import MonitoringPage from './components/dashboard/MonitoringPage';
import AnalyticsPage from './components/dashboard/AnalyticsPage';
import { CameraConfig } from './types/camera';
import type { AuthMeResponse } from './types/auth';
import { loadCamerasFromStorage, saveCamerasToStorage } from './cameraStorage';

type AppView = 'welcome' | 'onboarding' | 'dashboard';

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  nocode: 'Sign-in was cancelled or Google did not return an authorization code.',
  callback: 'Something went wrong while finishing sign-in. Try again.',
  config: 'The server is missing Google OAuth credentials.',
  access_denied:
    'Google returned access denied. If the consent screen never appeared, add your Google account as a Test user (OAuth consent screen → Audience) while the app is in Testing, or use an account allowed by your organization.',
  oauth: 'Google sign-in failed. Check the OAuth consent screen and authorized redirect URIs in Google Cloud Console.',
};

const AUTH_FALLBACK: AuthMeResponse = {
  authenticated: false,
  user: null,
  driveAppData: false,
  googleConfigured: false,
};

function storageEmailFromAuth(a: AuthMeResponse | null): string | null {
  if (!a?.authenticated || !a.user?.email) return null;
  return a.user.email;
}

export default function App() {
  const [view, setView] = useState<AppView>('welcome');
  const [activeTab, setActiveTab] = useState('overview');
  const [cameras, setCameras] = useState<CameraConfig[]>([]);
  const [auth, setAuth] = useState<AuthMeResponse | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const camerasHydratedForKey = useRef<string | null>(null);
  const skipPersistAfterHydrate = useRef(false);
  const camerasRef = useRef<CameraConfig[]>([]);
  camerasRef.current = cameras;

  const refreshAuth = useCallback(async () => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12_000);
    try {
      const res = await fetch("/api/auth/me", {
        credentials: "include",
        cache: "no-store",
        signal: controller.signal,
      });
      if (!res.ok) {
        setAuth(AUTH_FALLBACK);
        return;
      }
      const raw = (await res.json()) as Partial<AuthMeResponse> | null;
      if (!raw || typeof raw !== "object") {
        setAuth(AUTH_FALLBACK);
        return;
      }
      setAuth({
        authenticated: !!raw.authenticated,
        user: raw.user ?? null,
        driveAppData: !!raw.driveAppData,
        googleConfigured: !!raw.googleConfigured,
      });
    } catch {
      setAuth(AUTH_FALLBACK);
    } finally {
      window.clearTimeout(timeout);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth, view]);

  // Restore cameras from localStorage whenever Google identity changes (OAuth full reload clears React state).
  useEffect(() => {
    if (auth === null) return;
    const key = `${auth.authenticated}:${auth.user?.email ?? ''}`;
    if (camerasHydratedForKey.current === key) return;
    camerasHydratedForKey.current = key;
    skipPersistAfterHydrate.current = true;
    setCameras(loadCamerasFromStorage(storageEmailFromAuth(auth)));
  }, [auth]);

  useEffect(() => {
    if (auth === null) return;
    if (skipPersistAfterHydrate.current) {
      skipPersistAfterHydrate.current = false;
      return;
    }
    saveCamerasToStorage(cameras, storageEmailFromAuth(auth));
  }, [auth, cameras]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('signedIn') === '1') {
      setView('dashboard');
      window.history.replaceState({}, '', window.location.pathname);
      void refreshAuth();
    }
    const err = params.get('authError');
    if (err) {
      setAuthError(AUTH_ERROR_MESSAGES[err] ?? 'Sign-in failed.');
      window.history.replaceState({}, '', window.location.pathname);
      void refreshAuth();
      setView('welcome');
    }
  }, [refreshAuth]);

  const handleFinishOnboarding = (config: CameraConfig) => {
    const id = config.id ?? `camera-${Date.now()}`;
    const next = [...camerasRef.current, { ...config, id }];
    // Persist immediately so a slow /api/auth/me response cannot overwrite with [] before the first save.
    saveCamerasToStorage(next, storageEmailFromAuth(auth));
    setCameras(next);
    setView('dashboard');
  };

  const handleAddCamera = () => {
    setView('onboarding');
  };

  const renderDashboardContent = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview cameras={cameras} />;
      case 'cameras':
        return <CamerasPage cameras={cameras} onAddNew={handleAddCamera} />;
      case 'alerts':
        return <AlertsPage />;
      case 'monitoring':
        return <MonitoringPage cameras={cameras} />;
      case 'analytics':
        return <AnalyticsPage />;
      default:
        return <Overview cameras={cameras} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {view === 'welcome' ? (
        <WelcomeScreen
          auth={auth}
          authError={authError}
          onDismissError={() => setAuthError(null)}
          onContinueSetup={() => setView('onboarding')}
          onOpenDashboard={() => setView('dashboard')}
        />
      ) : view === 'onboarding' ? (
        <WizardNavigator onFinish={handleFinishOnboarding} onGoToWelcome={() => setView('welcome')} />
      ) : (
        <DashboardLayout
          activeTab={activeTab}
          onTabChange={setActiveTab}
          auth={auth}
          onRefreshAuth={refreshAuth}
        >
          {renderDashboardContent()}
        </DashboardLayout>
      )}
    </div>
  );
}


import React, { useState, useEffect, useCallback } from 'react';
import WizardNavigator from './components/onboarding/WizardNavigator';
import DashboardLayout from './components/dashboard/DashboardLayout';
import Overview from './components/dashboard/Overview';
import AlertsPage from './components/dashboard/AlertsPage';
import CamerasPage from './components/dashboard/CamerasPage';
import MonitoringPage from './components/dashboard/MonitoringPage';
import AnalyticsPage from './components/dashboard/AnalyticsPage';
import { CameraConfig } from './types/camera';
import type { AuthMeResponse } from './types/auth';

type AppView = 'onboarding' | 'dashboard';

export default function App() {
  const [view, setView] = useState<AppView>('onboarding');
  const [activeTab, setActiveTab] = useState('overview');
  const [cameras, setCameras] = useState<CameraConfig[]>([]);
  const [auth, setAuth] = useState<AuthMeResponse | null>(null);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (!res.ok) return;
      const json = (await res.json()) as AuthMeResponse;
      setAuth(json);
    } catch {
      setAuth(null);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth, view]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('signedIn') === '1') {
      setView('dashboard');
      window.history.replaceState({}, '', window.location.pathname);
      void refreshAuth();
    }
    if (params.get('authError')) {
      window.history.replaceState({}, '', window.location.pathname);
      void refreshAuth();
    }
  }, [refreshAuth]);

  const handleFinishOnboarding = (config: CameraConfig) => {
    const id = config.id ?? `camera-${Date.now()}`;
    setCameras(prev => [...prev, { ...config, id }]);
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
      {view === 'onboarding' ? (
        <WizardNavigator onFinish={handleFinishOnboarding} />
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


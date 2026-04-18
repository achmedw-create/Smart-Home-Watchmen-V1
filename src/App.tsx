import React, { useState } from 'react';
import WizardNavigator from './components/onboarding/WizardNavigator';
import DashboardLayout from './components/dashboard/DashboardLayout';
import Overview from './components/dashboard/Overview';
import AlertsPage from './components/dashboard/AlertsPage';
import CamerasPage from './components/dashboard/CamerasPage';
import { CameraConfig } from './types/camera';

type AppView = 'onboarding' | 'dashboard';

export default function App() {
  const [view, setView] = useState<AppView>('onboarding');
  const [activeTab, setActiveTab] = useState('overview');
  const [cameras, setCameras] = useState<CameraConfig[]>([]);

  const handleFinishOnboarding = (config: CameraConfig) => {
    setCameras(prev => [...prev, config]);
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
      default:
        return <Overview cameras={cameras} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {view === 'onboarding' ? (
        <WizardNavigator onFinish={handleFinishOnboarding} />
      ) : (
        <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
          {renderDashboardContent()}
        </DashboardLayout>
      )}
    </div>
  );
}


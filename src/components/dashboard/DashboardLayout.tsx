import React from 'react';
import { LayoutDashboard, Camera as CameraIcon, Bell, Settings, Droplets, Wind, LogOut, Menu, X, ClipboardList, BarChart3 } from 'lucide-react';
import type { AuthMeResponse } from '../../types/auth';

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

const SidebarItem = ({ icon, label, active, onClick }: SidebarItemProps) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
      active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export default function DashboardLayout({
  children,
  activeTab,
  onTabChange,
  auth,
  onRefreshAuth,
}: {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  auth: AuthMeResponse | null;
  onRefreshAuth: () => void;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } finally {
      onRefreshAuth();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 bg-white border-r border-slate-200 flex-col p-6 sticky top-0 h-screen">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
            <Droplets size={24} fill="white" />
          </div>
          <span className="text-xl font-black tracking-tight text-slate-900">PoolWatch AI</span>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarItem 
            icon={<LayoutDashboard size={20} />} 
            label="Overview" 
            active={activeTab === 'overview'} 
            onClick={() => onTabChange('overview')}
          />
          <SidebarItem 
            icon={<CameraIcon size={20} />} 
            label="Cameras" 
            active={activeTab === 'cameras'} 
            onClick={() => onTabChange('cameras')}
          />
          <SidebarItem 
            icon={<Bell size={20} />} 
            label="Alerts" 
            active={activeTab === 'alerts'} 
            onClick={() => onTabChange('alerts')}
          />
          <SidebarItem
            icon={<ClipboardList size={20} />}
            label="Monitoring"
            active={activeTab === 'monitoring'}
            onClick={() => onTabChange('monitoring')}
          />
          <SidebarItem
            icon={<BarChart3 size={20} />}
            label="Analytics"
            active={activeTab === 'analytics'}
            onClick={() => onTabChange('analytics')}
          />
          <SidebarItem icon={<Droplets size={20} />} label="Chemistry" active={activeTab === 'chemistry'} onClick={() => {}} />
          <SidebarItem icon={<Wind size={20} />} label="Weather" active={activeTab === 'weather'} onClick={() => {}} />
        </nav>

        <div className="pt-6 border-t border-slate-100 space-y-3">
          <div className="px-2 space-y-2">
            {auth?.authenticated ? (
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                <p className="font-bold text-slate-800 truncate" title={auth.user?.email ?? ''}>
                  {auth.user?.name || auth.user?.email}
                </p>
                <p className="text-slate-500 truncate mt-0.5">{auth.user?.email}</p>
                <p className="text-[10px] font-bold text-emerald-600 mt-2 uppercase tracking-wide">
                  {auth.driveAppData ? 'Drive App Data enabled' : 'Signed in'}
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-500 px-1 leading-relaxed">
                Sign in with Google to sync monitoring history to your hidden Drive App Data folder.
              </p>
            )}
            {auth?.googleConfigured ? (
              <a
                href="/api/auth/google"
                className="flex w-full items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 transition-colors text-sm"
              >
                {auth.authenticated ? 'Reconnect Google' : 'Sign in with Google'}
              </a>
            ) : (
              <p className="text-[10px] text-amber-700 px-1">Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on the server.</p>
            )}
          </div>
          <SidebarItem icon={<Settings size={20} />} label="Settings" />
          {auth?.authenticated ? (
            <button
              type="button"
              onClick={() => void logout()}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            >
              <LogOut size={20} />
              <span>Log out</span>
            </button>
          ) : null}
        </div>
      </aside>

      {/* Mobile Nav */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 px-4 flex items-center justify-between z-50 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Droplets className="text-blue-600 shrink-0" size={24} fill="currentColor" />
          <span className="font-bold text-slate-900 truncate">PoolWatch AI</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {auth?.googleConfigured && !auth.authenticated && (
            <a
              href="/api/auth/google"
              className="text-xs font-bold text-blue-600 px-2 py-1 rounded-lg border border-blue-100"
            >
              Google
            </a>
          )}
          <button type="button" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Menu">
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 lg:p-10 p-6 pt-24 lg:pt-10">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

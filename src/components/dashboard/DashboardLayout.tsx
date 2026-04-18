import React from 'react';
import { LayoutDashboard, Camera as CameraIcon, Bell, Settings, Droplets, Wind, LogOut, Menu, X } from 'lucide-react';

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

export default function DashboardLayout({ children, activeTab, onTabChange }: { children: React.ReactNode, activeTab: string, onTabChange: (tab: string) => void }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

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
          <SidebarItem icon={<Droplets size={20} />} label="Chemistry" active={activeTab === 'chemistry'} onClick={() => {}} />
          <SidebarItem icon={<Wind size={20} />} label="Weather" active={activeTab === 'weather'} onClick={() => {}} />
        </nav>

        <div className="pt-6 border-t border-slate-100 space-y-2">
          <SidebarItem icon={<Settings size={20} />} label="Settings" />
          <SidebarItem icon={<LogOut size={20} />} label="Log out" />
        </div>
      </aside>

      {/* Mobile Nav */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
          <Droplets className="text-blue-600" size={24} fill="currentColor" />
          <span className="font-bold text-slate-900">PoolWatch AI</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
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

import React from 'react';
import { ShieldCheck, Activity, Thermometer, Cloud, AlertCircle, TrendingUp, MoreVertical, Play, Camera } from 'lucide-react';
import { motion } from 'motion/react';
import LiveStream from '../onboarding/LiveStream';
import { CameraConfig } from '../../types/camera';

interface OverviewProps {
  cameras: CameraConfig[];
}

export default function Overview({ cameras }: OverviewProps) {
  const activeCamera = cameras[0] || null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Overview</h1>
          <p className="text-slate-500">Your pool is healthy and monitored.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-xl text-sm font-bold flex items-center gap-2">
            <ShieldCheck size={18} />
            System Secure
          </div>
          <div className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 flex items-center gap-2">
            <Cloud size={18} />
            74°F / Sunny
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Water Clarity" value="Crystal" status="Optimal" icon={<DropletIcon className="text-blue-500" />} />
        <StatCard title="Temperature" value="82°F" status="+2° Today" icon={<Thermometer className="text-orange-500" />} />
        <StatCard title="Debris Level" value="Low" status="24% Covered" icon={<TrendingUp className="text-emerald-500" />} />
        <StatCard title="Safety Status" value="Secure" status="No Activity" icon={<ShieldCheck className="text-indigo-500" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Live Feed Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Activity size={20} className="text-blue-600" />
                Live Feed
              </h2>
              <button className="text-sm font-bold text-blue-600 hover:text-blue-700">View Fullscreen</button>
            </div>
            <div className="aspect-video rounded-2xl overflow-hidden bg-slate-900 relative border border-slate-100 group">
              {activeCamera ? (
                <LiveStream streamUrl={activeCamera.streamUrl} className="w-full h-full" />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-3">
                  <Camera size={48} className="opacity-20" />
                  <p className="font-bold text-slate-400">No Cameras Linked</p>
                </div>
              )}
              
              {activeCamera && (
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-lg text-white text-[10px] font-black uppercase tracking-wider">
                    {activeCamera.name}
                  </div>
                  <button className="p-2 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full text-white transition-all">
                    <Play size={16} fill="white" />
                  </button>
                </div>
              )}
            </div>
            <div className="mt-6 grid grid-cols-3 gap-4">
              <HealthIndicator label="Feed Status" status={activeCamera ? "Stable" : "Offline"} />
              <HealthIndicator label="AI Engine" status={activeCamera ? "Active" : "Idle"} />
              <HealthIndicator label="Latency" status={activeCamera ? "140ms" : "--"} />
            </div>
          </div>
        </div>

        {/* Alerts & Insights Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Recent Alerts</h2>
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">2</span>
            </div>
            <div className="space-y-4">
              <AlertItem 
                type="info" 
                title="Debris Detected" 
                time="14 min ago" 
                description="Moderate debris concentration in North-East corner."
              />
              <AlertItem 
                type="success" 
                title="Chemistry Balanced" 
                time="2 hours ago" 
                description="pH levels stabilized at 7.4 after treatment."
              />
              <AlertItem 
                type="warning" 
                title="Feed Interrupted" 
                time="Yesterday" 
                description="Camera offline for 3 minutes due to network jitter."
              />
            </div>
            <button className="w-full mt-6 py-3 rounded-xl border border-slate-100 text-slate-600 text-sm font-bold hover:bg-slate-50 transition-all">
              View All History
            </button>
          </div>

          <div className="bg-blue-900 rounded-3xl p-6 text-white shadow-xl shadow-blue-900/20">
             <h3 className="text-lg font-bold mb-2 flex items-center gap-2">
               <SparkleIcon size={20} />
               AI Insight
             </h3>
             <p className="text-blue-100 text-sm leading-relaxed mb-4">
               Detected a 15% increase in surface debris. High wind forecast for tomorrow may require additional cleaning.
             </p>
             <div className="h-1 bg-white/20 rounded-full overflow-hidden">
               <motion.div 
                 className="h-full bg-white" 
                 initial={{ width: 0 }}
                 animate={{ width: '65%' }}
                 transition={{ duration: 1, delay: 0.5 }}
               />
             </div>
             <p className="mt-2 text-[10px] font-bold text-blue-300 uppercase tracking-widest">Confidence: High</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, status, icon }: { title: string, value: string, status: string, icon: React.ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center">
          {icon}
        </div>
        <button className="text-slate-400 hover:text-slate-600 outline-none transition-colors">
          <MoreVertical size={18} />
        </button>
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <div className="flex items-baseline justify-between">
          <h3 className="text-2xl font-black text-slate-900">{value}</h3>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{status}</span>
        </div>
      </div>
    </div>
  );
}

function AlertItem({ type, title, time, description }: { type: 'info' | 'success' | 'warning', title: string, time: string, description: string }) {
  const colors = {
    info: 'bg-blue-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500'
  };

  return (
    <div className="flex gap-4 group cursor-pointer">
      <div className="flex flex-col items-center">
        <div className={`w-2.5 h-2.5 rounded-full ${colors[type]} mt-1.5`} />
        <div className="flex-1 w-px bg-slate-100 my-2" />
      </div>
      <div className="flex-1 pb-4">
        <div className="flex justify-between items-center mb-1">
          <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{title}</h4>
          <span className="text-[10px] text-slate-400 font-medium">{time}</span>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed font-medium">{description}</p>
      </div>
    </div>
  );
}

function HealthIndicator({ label, status }: { label: string, status: string }) {
  return (
    <div className="px-4 py-3 bg-slate-50 rounded-xl border border-slate-100">
      <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{label}</p>
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span className="text-xs font-black text-slate-900">{status}</span>
      </div>
    </div>
  );
}

const DropletIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6.1 11.1 5.1 13 5.1 15c0 3.9 3.1 7 6.9 7z" />
  </svg>
);

const SparkleIcon = ({ className, size = 24 }: { className?: string, size?: number }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    <path d="M5 3v4" />
    <path d="M19 17v4" />
    <path d="M3 5h4" />
    <path d="M17 19h4" />
  </svg>
);

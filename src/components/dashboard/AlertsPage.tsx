import React from 'react';
import { Bell, Filter, Search, MoreHorizontal, CheckCircle2, AlertTriangle, Info, Clock, ExternalLink, Play } from 'lucide-react';

const ALERTS = [
  { 
    id: '1', 
    type: 'security', 
    title: 'Unknown Person Detected', 
    time: '2 minutes ago', 
    severity: 'critical', 
    status: 'active',
    description: 'A person was detected near the pool boundary. No active whitelist sessions found.',
    location: 'Main Pool Area'
  },
  { 
    id: '2', 
    type: 'maintenance', 
    title: 'Debris Accumulation', 
    time: '1 hour ago', 
    severity: 'medium', 
    status: 'acknowledged',
    description: 'High concentration of organic debris detected in the deep end.',
    location: 'North-East Sector'
  },
  { 
    id: '3', 
    type: 'chemistry', 
    title: 'pH Level Warning', 
    time: '4 hours ago', 
    severity: 'low', 
    status: 'resolved',
    description: 'Calculated pH (7.8) is slightly above the recommended threshold of 7.6.',
    location: 'Water Sensors'
  },
  { 
    id: '4', 
    type: 'system', 
    title: 'Connection Dropped', 
    time: '6 hours ago', 
    severity: 'high', 
    status: 'resolved',
    description: 'Network gateway lost connection to Edge Agent for 4 minutes.',
    location: 'Site Gateway'
  }
];

export default function AlertsPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Alert Center</h1>
          <p className="text-slate-500">Manage and review all system detections.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button className="flex-1 sm:flex-none px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
            <Filter size={18} />
            Filter
          </button>
          <button className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2">
            Mark all read
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {ALERTS.map((alert) => (
          <div key={alert.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getSeverityColor(alert.severity)}`}>
                    {getSeverityIcon(alert.severity)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-lg uppercase tracking-tight">{alert.title}</h3>
                      {alert.status === 'active' && (
                         <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs font-medium text-slate-400">
                      <span className="flex items-center gap-1"><Clock size={14} /> {alert.time}</span>
                      <span className="flex items-center gap-1 font-bold text-slate-500 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded-md">{alert.location}</span>
                    </div>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <StatusBadge status={alert.status} />
                    <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-all">
                      <MoreHorizontal size={20} />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed font-medium">
                  {alert.description}
                </p>
                <div className="flex gap-4">
                  <button className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
                    View Footage <ExternalLink size={12} />
                  </button>
                  <button className="text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors">
                    Report False Positive
                  </button>
                </div>
              </div>
              
              <div className="w-full md:w-48 aspect-video md:aspect-[4/3] rounded-2xl bg-slate-900 overflow-hidden relative border border-slate-100 shadow-inner group-hover:scale-[1.02] transition-transform">
                <img 
                  src={`https://picsum.photos/seed/alert-${alert.id}/400/300`} 
                  alt="Detection Snapshot" 
                  className="w-full h-full object-cover opacity-80"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-blue-600/10 group-hover:bg-transparent transition-colors" />
                <div className="absolute top-2 right-2 p-1.5 bg-black/50 backdrop-blur-md rounded-lg text-white">
                  <Play size={14} fill="white" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function getSeverityColor(severity: string) {
  switch (severity) {
    case 'critical': return 'bg-red-100 text-red-600 shadow-inner';
    case 'high': return 'bg-orange-100 text-orange-600';
    case 'medium': return 'bg-amber-100 text-amber-600';
    default: return 'bg-slate-100 text-slate-600';
  }
}

function getSeverityIcon(severity: string) {
  switch (severity) {
    case 'critical': return <AlertTriangle size={24} />;
    case 'high': return <AlertTriangle size={24} />;
    case 'medium': return <Info size={24} />;
    default: return <Info size={24} />;
  }
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    active: 'bg-red-50 text-red-600 border-red-100',
    acknowledged: 'bg-amber-50 text-amber-600 border-amber-100',
    resolved: 'bg-emerald-50 text-emerald-600 border-emerald-100'
  } as any;

  return (
    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${styles[status]}`}>
      {status}
    </span>
  );
}

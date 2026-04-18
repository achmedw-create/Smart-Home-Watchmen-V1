import React from 'react';
import { Camera as CameraIcon, Plus, MoreVertical, Link as LinkIcon, Shield, Activity, RefreshCw } from 'lucide-react';
import { CameraConfig } from '../../types/camera';
import LiveStream from '../onboarding/LiveStream';

interface CamerasPageProps {
  cameras: CameraConfig[];
  onAddNew: () => void;
}

export default function CamerasPage({ cameras, onAddNew }: CamerasPageProps) {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Manage Cameras</h1>
          <p className="text-slate-500">Manage your stream sources and monitoring zones.</p>
        </div>
        <button 
          onClick={onAddNew}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
        >
          <Plus size={20} />
          Add New Camera
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {cameras.length === 0 ? (
          <div className="lg:col-span-2 flex flex-col items-center justify-center p-20 bg-white rounded-3xl border-2 border-dashed border-slate-200 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center mb-4">
              <CameraIcon size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No Cameras Found</h3>
            <p className="text-slate-500 max-w-xs mb-8">You haven't added any cameras yet. Start the onboarding process to secure your pool.</p>
            <button 
              onClick={onAddNew}
              className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
            >
              Start Onboarding
            </button>
          </div>
        ) : (
          cameras.map((camera, index) => (
            <div key={camera.streamUrl + index} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col group">
              <div className="aspect-video relative bg-slate-900 overflow-hidden">
                <LiveStream streamUrl={camera.streamUrl} className="w-full h-full" />
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="px-2 py-1 bg-black/50 backdrop-blur-md rounded border border-white/20 text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Online
                  </span>
                  {camera.boundary && (
                    <span className="px-2 py-1 bg-blue-600/80 backdrop-blur-md rounded border border-blue-400/30 text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1.5">
                      <Shield size={10} />
                      Zone Active
                    </span>
                  )}
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{camera.name}</h3>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 font-medium">
                      <span className="flex items-center gap-1"><Activity size={14} /> {camera.resolution || 'Auto'}</span>
                      <span className="flex items-center gap-1"><RefreshCw size={14} /> {camera.codec || 'Native'}</span>
                    </div>
                  </div>
                  <button className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-all">
                    <MoreVertical size={20} />
                  </button>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                    <LinkIcon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stream Source</p>
                    <p className="text-[11px] text-slate-600 truncate font-mono">{camera.streamUrl}</p>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all">
                    Calibrate Zones
                  </button>
                  <button className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all">
                    Settings
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

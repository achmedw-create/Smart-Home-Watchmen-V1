import React from 'react';
import { CameraConfig } from '../../../types/camera';
import { Search, QrCode, Link as LinkIcon, Camera, Loader2, RefreshCw } from 'lucide-react';
import { useCameraDiscovery } from '../../../hooks/useCameraDiscovery';

interface StepProps {
  config: CameraConfig;
  onUpdate: (updates: Partial<CameraConfig>) => void;
  onNext: () => void;
}

export default function Step1Discovery({ config, onUpdate }: StepProps) {
  const { isScanning, results, scan } = useCameraDiscovery();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Discover Your Camera</h2>
        <p className="text-slate-500">Choose how you want to connect your pool camera to PoolWatch AI.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2 space-y-4">
          <button 
            disabled={isScanning}
            onClick={scan}
            className="w-full flex items-center justify-between p-6 rounded-2xl border-2 border-blue-100 bg-blue-50/30 hover:border-blue-500 transition-all group text-left disabled:opacity-50"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                {isScanning ? <Loader2 className="animate-spin" size={24} /> : <Search size={24} />}
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Local Network Scan</h3>
                <p className="text-sm text-slate-500">Find ONVIF cameras automatically</p>
              </div>
            </div>
            {isScanning ? (
              <span className="text-sm font-medium text-blue-600 animate-pulse">Scanning...</span>
            ) : (
              <RefreshCw size={20} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
            )}
          </button>

          {results.length > 0 && (
            <div className="grid grid-cols-1 gap-2 animate-in fade-in slide-in-from-top-4 duration-500">
              {results.map((cam) => (
                <button
                  key={cam.url}
                  onClick={() => onUpdate({ name: cam.name, streamUrl: cam.url })}
                  className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                    config.streamUrl === cam.url 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Camera size={18} className={config.streamUrl === cam.url ? 'text-blue-600' : 'text-slate-400'} />
                    <div className="text-left">
                      <div className="font-semibold text-slate-900">{cam.name}</div>
                      <div className="text-xs text-slate-500 font-mono">{cam.url}</div>
                    </div>
                  </div>
                  {config.streamUrl === cam.url && <div className="w-2 h-2 rounded-full bg-blue-600 shadow-lg shadow-blue-200" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <button 
          className={`flex flex-col items-start p-6 rounded-2xl border-2 transition-all group text-left ${
            config.streamUrl?.includes('sample') ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-blue-500'
          }`}
          onClick={() => onUpdate({ 
            name: 'Sample Camera Feed',
            streamUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' 
          })}
        >
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ${
            config.streamUrl?.includes('sample') ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
          }`}>
            <Camera size={24} />
          </div>
          <h3 className="font-bold text-slate-900 mb-1">Try Sample Feed</h3>
          <p className="text-sm text-slate-500">Perfect for exploring without physical hardware.</p>
        </button>

        <div className="p-6 rounded-2xl border-2 border-slate-100 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
              <LinkIcon size={20} />
            </div>
            <h3 className="font-bold text-slate-900">Manual RTSP URL</h3>
          </div>
          <input 
            type="text" 
            placeholder="rtsp://username:password@ip-address:port/path"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
            value={config.streamUrl.startsWith('https') ? '' : config.streamUrl}
            onChange={(e) => onUpdate({ streamUrl: e.target.value })}
          />
        </div>
      </div>

      {config.streamUrl && (
        <div className="p-4 bg-blue-900 text-white rounded-2xl flex items-center justify-between shadow-xl shadow-blue-900/20 animate-in fade-in zoom-in duration-300">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-white/20 rounded-lg">
              <Camera size={20} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-blue-300 font-bold">Selected Feed</p>
              <p className="font-medium truncate max-w-[200px] sm:max-w-xs">{config.streamUrl}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/30">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Ready
          </div>
        </div>
      )}
    </div>
  );
}

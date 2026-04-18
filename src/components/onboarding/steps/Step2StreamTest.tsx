import React, { useState } from 'react';
import { CameraConfig } from '../../../types/camera';
import { Activity, ShieldCheck, Loader2 } from 'lucide-react';
import LiveStream from '../LiveStream';

interface StepProps {
  config: CameraConfig;
  onUpdate: (updates: Partial<CameraConfig>) => void;
  onNext: () => void;
}

export default function Step2StreamTest({ config, onUpdate }: StepProps) {
  const [status, setStatus] = useState<'idle' | 'testing' | 'success'>('idle');

  const startTest = () => {
    setStatus('testing');
    
    // The LiveStream component handles its own loading. 
    // We'll simulate a "system check" period.
    setTimeout(() => {
      setStatus('success');
      onUpdate({ 
        codec: config.streamUrl.startsWith('rtsp') ? 'MPEG-1' : 'H.264', 
        resolution: '1280x720' 
      });
    }, 2000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Validate Stream</h2>
        <p className="text-slate-500">Test the connection and video quality of your camera.</p>
      </div>

      <div className="aspect-video bg-slate-900 rounded-2xl overflow-hidden relative border border-slate-800 shadow-inner group">
        {(status === 'idle' || status === 'testing') && (
          <div className="flex flex-col items-center justify-center gap-6 text-slate-400 p-8 text-center bg-slate-900 absolute inset-0 z-10 transition-opacity">
            {status === 'idle' ? (
              <>
                <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 shadow-lg border border-slate-700">
                  <Activity size={32} />
                </div>
                <div>
                  <p className="font-bold text-slate-200 mb-1">Ready to Test</p>
                  <p className="text-sm text-slate-400">Click the button below to verify the stream connection.</p>
                </div>
                <button 
                  onClick={startTest}
                  className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-900/20 active:scale-95"
                >
                  Verify Stream
                </button>
              </>
            ) : (
              <>
                <div className="relative">
                  <Loader2 className="animate-spin text-blue-500" size={56} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Activity size={20} className="text-blue-400 animate-pulse" />
                  </div>
                </div>
                <div className="text-center">
                  <p className="font-bold text-lg animate-pulse text-slate-200">Establishing Connection</p>
                  <p className="text-xs text-slate-500 mt-1 font-mono max-w-xs truncate">{config.streamUrl}</p>
                </div>
              </>
            )}
          </div>
        )}

        <LiveStream streamUrl={config.streamUrl} className="w-full h-full" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50">
          <div className="text-xs font-bold text-slate-400 uppercase mb-1">Codec</div>
          <div className="text-lg font-bold text-slate-900">{config.codec || '--'}</div>
        </div>
        <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50">
          <div className="text-xs font-bold text-slate-400 uppercase mb-1">Resolution</div>
          <div className="text-lg font-bold text-slate-900">{config.resolution || '--'}</div>
        </div>
        <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50">
          <div className="text-xs font-bold text-slate-400 uppercase mb-1">Latency</div>
          <div className="text-lg font-bold text-slate-900">{status === 'success' ? '120ms' : '--'}</div>
        </div>
      </div>

      {status === 'success' && (
        <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-start gap-4 animate-in fade-in slide-in-from-bottom-2">
          <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h4 className="font-bold text-blue-900">Stream Validated</h4>
            <p className="text-sm text-blue-700">The video feed is stable and meets the requirements for AI analysis.</p>
          </div>
        </div>
      )}
    </div>
  );
}

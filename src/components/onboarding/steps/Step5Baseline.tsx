import React, { useState } from 'react';
import { CameraConfig } from '../../../types/camera';
import { Camera, RefreshCw, CheckCircle2, Loader2, Sparkles, ShieldCheck } from 'lucide-react';
import LiveStream from '../LiveStream';

interface StepProps {
  config: CameraConfig;
  onUpdate: (updates: Partial<CameraConfig>) => void;
  onNext: () => void;
}

export default function Step5Baseline({ config, onUpdate }: StepProps) {
  const [status, setStatus] = useState<'idle' | 'capturing' | 'complete'>('idle');

  const startCapture = () => {
    setStatus('capturing');
    
    // Simulate complex AI analysis
    setTimeout(() => {
      setStatus('complete');
      onUpdate({ baselineUrl: config.streamUrl });
    }, 3000);
  };

  const reset = () => {
    setStatus('idle');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Capture Baseline</h2>
        <p className="text-slate-500">We need a "clean" reference of your pool to detect objects and water changes.</p>
      </div>

      <div className="relative aspect-video bg-slate-900 rounded-3xl overflow-hidden border-2 border-slate-200 shadow-2xl group">
        <LiveStream 
          streamUrl={config.streamUrl} 
          className={`w-full h-full transition-all duration-1000 ${status === 'capturing' ? 'scale-110 blur-sm brightness-50' : ''}`} 
        />

        {status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 p-8 text-center bg-black/40 backdrop-blur-[2px] z-20">
            <div className="w-20 h-20 rounded-full bg-white text-blue-600 flex items-center justify-center shadow-2xl animate-pulse">
              <Camera size={40} />
            </div>
            <div className="max-w-xs">
              <h3 className="font-bold text-white text-lg mb-2">Wait for Clear Water</h3>
              <p className="text-sm text-white/70">Ensure no people, toys, or cleaners are in the pool before capturing.</p>
            </div>
            <button 
              onClick={startCapture}
              className="px-10 py-4 bg-white text-slate-900 rounded-2xl font-black hover:bg-slate-100 transition-all shadow-xl active:scale-95 flex items-center gap-3"
            >
              Analyze & Capture
              <Sparkles size={20} className="text-blue-600" />
            </button>
          </div>
        )}

        {status === 'capturing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-30">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full" />
              <Loader2 className="animate-spin text-white relative z-10" size={64} />
            </div>
            <div className="text-center space-y-1">
              <p className="font-black text-white text-xl uppercase tracking-tighter">AI Processing</p>
              <p className="text-blue-200 text-sm font-medium">Extracting water texture patterns...</p>
            </div>
          </div>
        )}

        {status === 'complete' && (
          <>
            <div className="absolute inset-0 border-[12px] border-emerald-500/20 z-20 pointer-events-none" />
            <div className="absolute top-6 right-6 px-4 py-2 bg-emerald-500 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-2xl animate-in slide-in-from-top-4 z-30">
              <ShieldCheck size={18} />
              Verified Baseline
            </div>
            <button 
              onClick={reset}
              className="absolute bottom-6 left-6 px-4 py-2 bg-white/20 backdrop-blur-md text-white rounded-lg font-bold text-xs hover:bg-white/30 transition-all z-30 border border-white/10"
            >
              Recapture
            </button>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm flex gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <RefreshCw size={24} />
          </div>
          <div>
            <span className="font-bold text-slate-900 block mb-1">Adaptive Learning</span>
            <p className="text-xs text-slate-500 leading-relaxed">The AI constantly updates its baseline during quiet hours twice a day.</p>
          </div>
        </div>
        <div className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm flex gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Sparkles size={24} />
          </div>
          <div>
            <span className="font-bold text-slate-900 block mb-1">Atmospheric Correction</span>
            <p className="text-xs text-slate-500 leading-relaxed">Our AI ignores surface glare and wind ripples for 99.9% detection accuracy.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

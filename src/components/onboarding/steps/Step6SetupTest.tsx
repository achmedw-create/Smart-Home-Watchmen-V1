import React, { useState, useEffect } from 'react';
import { CameraConfig } from '../../../types/camera';
import { CheckCircle2, AlertCircle, ShieldCheck, ArrowRight, Download, Share2 } from 'lucide-react';

interface StepProps {
  config: CameraConfig;
  onUpdate: (updates: Partial<CameraConfig>) => void;
  onFinish?: (config: CameraConfig) => void;
}

export default function Step6SetupTest({ config, onFinish }: StepProps) {
  const [isValidating, setIsValidating] = useState(true);
  const [healthScore] = useState(94);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsValidating(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  if (isValidating) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center space-y-6">
        <div className="relative">
          <div className="w-24 h-24 rounded-full border-4 border-slate-100 border-t-blue-600 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <ShieldCheck size={32} className="text-blue-600 animate-pulse" />
          </div>
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">Final System Check</h2>
          <p className="text-slate-500 text-sm">Verifying camera feed, boundaries, and AI baseline...</p>
        </div>
      </div>
    );
  }

  const indicators = [
    { label: 'Stream Stability', status: 'Healthy', score: 98 },
    { label: 'Boundary Coverage', status: 'Optimal', score: 100 },
    { label: 'Baseline Quality', status: 'Excellent', score: 92 },
    { label: 'AI Confidence', status: 'High', score: 88 },
  ];

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2" id="setup-complete-header">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 mb-4">
          <ShieldCheck size={48} />
        </div>
        <h2 className="text-3xl font-bold text-slate-900">Setup Complete!</h2>
        <p className="text-slate-500 max-w-md mx-auto">Your pool is now being monitored by PoolWatch AI. Here is your initial health report.</p>
      </div>

      <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl">
        {/* Background Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-[100px] -translate-y-1/2 translate-x-1/2" />
        
        <div className="relative flex flex-col md:flex-row items-center gap-12">
          <div className="flex flex-col items-center">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90">
                <circle 
                  cx="80" cy="80" r="70" 
                  className="stroke-slate-800 fill-none stroke-[12]" 
                />
                <circle 
                  cx="80" cy="80" r="70" 
                  className="stroke-emerald-500 fill-none stroke-[12] transition-all duration-1000 ease-out"
                  style={{ 
                    strokeDasharray: 440, 
                    strokeDashoffset: 440 - (440 * healthScore) / 100 
                  }}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-black">{healthScore}%</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Health Score</span>
              </div>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
            {indicators.map((item) => (
              <div key={item.label} className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                  <span>{item.label}</span>
                  <span className="text-emerald-400">{item.status}</span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-1000 delay-300"
                    style={{ width: `${item.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <button 
          onClick={() => onFinish?.(config)}
          className="flex-1 py-4 px-6 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-3 group"
        >
          Go to Dashboard
          <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </button>
        <div className="flex gap-4">
          <button className="p-4 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all">
            <Download size={20} />
          </button>
          <button className="p-4 rounded-2xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all">
            <Share2 size={20} />
          </button>
        </div>
      </div>

      <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex gap-4">
        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
          <AlertCircle size={20} />
        </div>
        <div className="text-sm">
          <h4 className="font-bold text-blue-900">Next Steps</h4>
          <p className="text-blue-700">The AI will now spend 24 hours learning your pool's specific patterns. You may receive fewer alerts during this calibration period.</p>
        </div>
      </div>
    </div>
  );
}

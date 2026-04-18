import React from 'react';
import { CameraConfig } from '../../../types/camera';
import { Layout, Maximize2, Sun, Moon, Info } from 'lucide-react';
import LiveStream from '../LiveStream';

interface StepProps {
  config: CameraConfig;
  onUpdate: (updates: Partial<CameraConfig>) => void;
  onNext: () => void;
}

export default function Step3Placement({ config }: StepProps) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Camera Placement</h2>
        <p className="text-slate-500">Ensure your camera is positioned correctly for optimal detection.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Layout size={18} className="text-blue-600" />
              Guidelines
            </h3>
            <ul className="space-y-3">
              {[
                'Mount 8-12 feet above ground level',
                'Ensure clear line of sight to the entire pool',
                'Avoid direct glare from the sun or pool lights',
                'Minimize movement from nearby trees or flags'
              ].map((tip, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-600">
                  <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 text-[10px] font-bold">
                    {i + 1}
                  </div>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex gap-3">
            <Info className="text-amber-600 shrink-0" size={20} />
            <p className="text-xs text-amber-800 leading-relaxed">
              <strong>Tip:</strong> If your camera has a wide-angle lens, try to center the pool in the frame to reduce distortion at the edges.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="aspect-square bg-slate-900 rounded-2xl overflow-hidden relative border border-slate-800 shadow-xl">
             <LiveStream streamUrl={config.streamUrl} className="w-full h-full" />
             
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-3/4 h-3/4 border-2 border-dashed border-white/30 rounded-lg flex items-center justify-center">
                <Maximize2 className="text-white/20" size={48} />
              </div>
            </div>
          </div>
          <div className="flex justify-between gap-4">
            <button className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-2">
              <Sun size={16} /> Day View
            </button>
            <button className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-2">
              <Moon size={16} /> Night View
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

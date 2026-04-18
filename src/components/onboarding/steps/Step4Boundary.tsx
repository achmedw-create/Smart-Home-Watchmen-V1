import React, { useState, useRef } from 'react';
import { CameraConfig, Point } from '../../../types/camera';
import { MousePointer2, Undo2, Trash2, Save } from 'lucide-react';
import LiveStream from '../LiveStream';

interface StepProps {
  config: CameraConfig;
  onUpdate: (updates: Partial<CameraConfig>) => void;
  onNext: () => void;
}

export default function Step4Boundary({ config, onUpdate }: StepProps) {
  const [points, setPoints] = useState<Point[]>(config.boundary || []);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    const newPoints = [...points, { x, y }];
    setPoints(newPoints);
    onUpdate({ boundary: newPoints });
  };

  const undo = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newPoints = points.slice(0, -1);
    setPoints(newPoints);
    onUpdate({ boundary: newPoints });
  };

  const clear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPoints([]);
    onUpdate({ boundary: [] });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Define Pool Boundary</h2>
          <p className="text-slate-500">Click on the video to draw a polygon around the water surface.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={undo}
            disabled={points.length === 0}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 transition-all shadow-sm"
            title="Undo last point"
          >
            <Undo2 size={20} />
          </button>
          <button 
            onClick={clear}
            disabled={points.length === 0}
            className="p-2.5 rounded-xl border border-slate-200 text-red-600 hover:bg-red-50 disabled:opacity-30 transition-all shadow-sm"
            title="Clear all points"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      <div 
        ref={containerRef}
        onClick={handleCanvasClick}
        className="aspect-video bg-slate-900 rounded-2xl overflow-hidden relative cursor-crosshair border-4 border-slate-200 shadow-2xl group"
      >
        <LiveStream streamUrl={config.streamUrl} className="w-full h-full" />
        
        {/* Interaction Layer */}
        <div className="absolute inset-0 bg-transparent z-10" />

        <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
          {points.length > 0 && (
            <>
              {/* Polygon Fill */}
              <polygon 
                points={points.map(p => `${p.x}%,${p.y}%`).join(' ')}
                className="fill-blue-500/30 stroke-blue-500 stroke-2"
              />
              
              {/* Points */}
              {points.map((p, i) => (
                <circle 
                  key={i}
                  cx={`${p.x}%`}
                  cy={`${p.y}%`}
                  r="6"
                  className="fill-white stroke-blue-600 stroke-2 shadow-lg"
                />
              ))}
            </>
          )}
        </svg>

        {points.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <div className="bg-black/60 backdrop-blur-md px-6 py-3 rounded-full text-white font-bold flex items-center gap-3 border border-white/20 shadow-2xl">
              <MousePointer2 size={20} className="animate-bounce" />
              Click on the water to start drawing
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
        <div className="flex -space-x-2">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden shadow-sm">
              <img src={`https://i.pravatar.cc/100?img=${i + 20}`} alt="User" referrerPolicy="no-referrer" />
            </div>
          ))}
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          <span className="font-bold text-slate-700 block sm:inline">Expert Tip: </span> 
          Draw the boundary slightly outside the water edge to account for ripples. 
          Exclude fixed objects like diving boards or ladders.
        </p>
      </div>

      {points.length >= 3 && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-between animate-in fade-in zoom-in-95 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-200">
              <Save size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-900">Virtual Net Defined</p>
              <p className="text-xs text-emerald-600">{points.length} coordinates captured</p>
            </div>
          </div>
          <div className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-100 px-3 py-1 rounded-full">Optimal Coverage</div>
        </div>
      )}
    </div>
  );
}

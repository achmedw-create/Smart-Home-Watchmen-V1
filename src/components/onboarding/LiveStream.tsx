import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Activity, AlertTriangle } from 'lucide-react';

interface LiveStreamProps {
  streamUrl: string;
  className?: string;
}

declare global {
  interface Window {
    JSMpeg: any;
  }
}

export default function LiveStream({ streamUrl, className = "" }: LiveStreamProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<any>(null);
  const [status, setStatus] = useState<'loading' | 'playing' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  const loadJSMpeg = () => {
    return new Promise<void>((resolve, reject) => {
      if (window.JSMpeg) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/gh/phoboslab/jsmpeg/jsmpeg.min.js';
      script.onload = () => resolve();
      script.onerror = () => reject();
      document.head.appendChild(script);
    });
  };

  useEffect(() => {
    let active = true;

    if (streamUrl.startsWith('rtsp://')) {
      loadJSMpeg().then(() => {
        if (!active) return;
        
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/api/stream?url=${encodeURIComponent(streamUrl)}`;
        
        try {
          playerRef.current = new window.JSMpeg.Player(wsUrl, {
            canvas: canvasRef.current,
            autoplay: true,
            onSourceEstablished: () => {
              if (active) setStatus('playing');
            },
            onStalled: () => {
              console.warn('JSMpeg stream stalled');
            }
          });
        } catch (err) {
          if (active) {
            setError('Failed to initialize stream player');
            setStatus('error');
          }
        }
      }).catch(() => {
        if (active) {
          setError('Failed to load video decoder');
          setStatus('error');
        }
      });
    } else if (streamUrl.endsWith('.mp4')) {
      setStatus('playing');
    } else {
      // Fallback for demo
      const timer = setTimeout(() => {
        if (active) setStatus('playing');
      }, 1000);
      return () => clearTimeout(timer);
    }

    return () => {
      active = false;
      if (playerRef.current) {
        playerRef.current.destroy();
      }
    };
  }, [streamUrl]);

  return (
    <div className={`relative bg-slate-900 overflow-hidden ${className}`}>
      {streamUrl.startsWith('rtsp://') ? (
        <canvas 
          ref={canvasRef} 
          className={`w-full h-full object-contain transition-opacity duration-500 ${status === 'playing' ? 'opacity-100' : 'opacity-0'}`} 
        />
      ) : streamUrl.endsWith('.mp4') ? (
        <video 
          src={streamUrl} 
          autoPlay 
          muted 
          loop 
          className="w-full h-full object-cover"
        />
      ) : (
        <img 
          src="https://picsum.photos/seed/pool-camera/1280/720" 
          alt="Live Stream Preview" 
          className="w-full h-full object-cover opacity-80"
          referrerPolicy="no-referrer"
        />
      )}

      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-sm">
          <Loader2 className="animate-spin text-blue-500" size={48} />
          <p className="mt-4 text-slate-300 font-medium animate-pulse">Establishing Stream...</p>
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 p-6 text-center">
          <AlertTriangle size={48} className="text-red-500 mb-4" />
          <p className="text-red-200 font-bold">Stream Connection Failed</p>
          <p className="text-red-400/80 text-sm mt-2">{error}</p>
        </div>
      )}

      <div className="absolute top-3 left-3 px-2 py-1 bg-black/50 backdrop-blur-md rounded border border-white/10 text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1.5">
        <div className={`w-1.5 h-1.5 rounded-full ${status === 'playing' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
        Live
      </div>
    </div>
  );
}

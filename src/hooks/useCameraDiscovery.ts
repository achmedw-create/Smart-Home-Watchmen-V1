import { useState, useCallback } from 'react';

interface DiscoveryResult {
  name: string;
  url: string;
  type: 'onvif' | 'rtsp' | 'manual';
}

export function useCameraDiscovery() {
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState<DiscoveryResult[]>([]);

  const scan = useCallback(async () => {
    setIsScanning(true);
    setResults([]);
    
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const mockResults: DiscoveryResult[] = [
      { name: 'Reolink 810A', url: 'rtsp://192.168.1.101:554/h264Preview_01_main', type: 'onvif' },
      { name: 'Hikvision DS-2CD', url: 'rtsp://192.168.1.105:554/Streaming/Channels/101', type: 'onvif' },
      { name: 'Amcrest Camera', url: 'rtsp://192.168.1.110:554/cam/realmonitor?channel=1&subtype=0', type: 'onvif' },
    ];
    
    setResults(mockResults);
    setIsScanning(false);
  }, []);

  return { isScanning, results, scan };
}
